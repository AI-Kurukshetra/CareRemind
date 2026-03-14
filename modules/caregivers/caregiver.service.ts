import { randomBytes } from "crypto";

import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma/client";
import { AppError } from "@/lib/utils/api";
import { notificationService } from "@/modules/notifications/notification.service";
import { authRepository } from "@/modules/auth/auth.repository";
import { caregiverRepository } from "./caregiver.repository";

type InviteInput = {
  name: string;
  phone: string;
  age: number;
  relationship: "SPOUSE" | "DAUGHTER" | "SON" | "DOCTOR" | "INSTITUTION";
  canViewReminders?: boolean;
  canViewHistory?: boolean;
  canReceiveAlerts?: boolean;
};

type AcceptInput = {
  fullName: string;
  email: string;
  password: string;
  timezone: string;
};

function appUrl() {
  return process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL;
}

function normalizePhone(phone: string) {
  return phone.trim();
}

function inviteLink(token: string) {
  const base = appUrl();

  if (!base) {
    throw new AppError("APP_URL is not configured", 500, "APP_URL_MISSING");
  }

  return `${base}/caregiver-invite/${token}`;
}

function makeToken() {
  return randomBytes(24).toString("hex");
}

function expired(date?: Date | null) {
  return !date || date <= new Date();
}

export const caregiverService = {
  async list(patientId: string) {
    const items = await caregiverRepository.listByPatient(patientId);

    return {
      items,
      summary: {
        total: items.length,
        active: items.filter((item) => item.status === "ACTIVE").length,
        pending: items.filter((item) => item.status === "PENDING").length
      }
    };
  },

  async invite(patientId: string, input: InviteInput) {
    const patient = await prisma.user.findUnique({
      where: { id: patientId }
    });

    if (!patient) {
      throw new AppError("Patient not found", 404, "PATIENT_NOT_FOUND");
    }

    const phone = normalizePhone(input.phone);
    const existing = await caregiverRepository.findByPatientAndPhone(patientId, phone);

    if (existing && existing.status !== "REVOKED" && existing.status !== "BLOCKED") {
      throw new AppError(
        "Caregiver invite already exists for this mobile number",
        409,
        "CAREGIVER_ALREADY_LINKED"
      );
    }

    const token = makeToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);

    const record = existing
      ? await prisma.caregiver.update({
          where: { id: existing.id },
          data: {
            caregiverId: null,
            inviteName: input.name.trim(),
            invitePhone: phone,
            inviteAge: input.age,
            relationship: input.relationship,
            inviteToken: token,
            inviteExpiresAt: expiresAt,
            status: "PENDING",
            acceptedAt: null,
            revokedAt: null,
            canViewReminders: input.canViewReminders ?? true,
            canViewHistory: input.canViewHistory ?? true,
            canReceiveAlerts: input.canReceiveAlerts ?? true
          },
          include: {
            caregiver: true
          }
        })
      : await prisma.caregiver.create({
          data: {
            patientId,
            inviteName: input.name.trim(),
            invitePhone: phone,
            inviteAge: input.age,
            relationship: input.relationship,
            inviteToken: token,
            inviteExpiresAt: expiresAt,
            canViewReminders: input.canViewReminders ?? true,
            canViewHistory: input.canViewHistory ?? true,
            canReceiveAlerts: input.canReceiveAlerts ?? true
          },
          include: {
            caregiver: true
          }
        });

    await notificationService.sendCaregiverInviteSms({
      phone,
      patientName: patient.fullName,
      inviteeName: record.inviteName,
      inviteLink: inviteLink(token)
    });

    return record;
  },

  async getInvite(token: string) {
    const invite = await caregiverRepository.findInviteByToken(token);

    if (!invite || invite.status !== "PENDING" || expired(invite.inviteExpiresAt)) {
      throw new AppError("Invite not found", 404, "INVITE_NOT_FOUND");
    }

    return {
      id: invite.id,
      patientName: invite.patient.fullName,
      inviteName: invite.inviteName,
      invitePhone: invite.invitePhone,
      inviteAge: invite.inviteAge,
      relationship: invite.relationship,
      inviteExpiresAt: invite.inviteExpiresAt
    };
  },

  async accept(token: string, input: AcceptInput, currentUserId?: string) {
    const invite = await caregiverRepository.findInviteByToken(token);

    if (!invite || invite.status !== "PENDING" || expired(invite.inviteExpiresAt)) {
      throw new AppError("Invite not found", 404, "INVITE_NOT_FOUND");
    }

    let caregiverUser = currentUserId
      ? await prisma.user.findUnique({ where: { id: currentUserId } })
      : null;

    if (caregiverUser) {
      if (caregiverUser.role !== "CAREGIVER") {
        throw new AppError(
          "Only caregiver accounts can accept invites",
          403,
          "CAREGIVER_ROLE_REQUIRED"
        );
      }

      if (caregiverUser.phone && caregiverUser.phone !== invite.invitePhone) {
        throw new AppError(
          "Signed in caregiver mobile number does not match this invite",
          409,
          "INVITE_PHONE_MISMATCH"
        );
      }

      if (!caregiverUser.phone) {
        caregiverUser = await prisma.user.update({
          where: { id: caregiverUser.id },
          data: { phone: invite.invitePhone }
        });
      }
    } else {
      const email = input.email.trim().toLowerCase();
      const fullName = input.fullName.trim();
      const timezone = input.timezone.trim() || "UTC";
      const phoneOwner = await authRepository.findUserByPhone(invite.invitePhone);

      if (phoneOwner) {
        throw new AppError(
          "A caregiver account already exists for this mobile number. Sign in to accept the invite.",
          409,
          "EXISTING_CAREGIVER_LOGIN_REQUIRED"
        );
      }

      const existingEmail = await authRepository.findUserByEmail(email);

      if (existingEmail) {
        throw new AppError("Email already registered", 409, "EMAIL_TAKEN");
      }

      caregiverUser = await authRepository.createUser({
        fullName,
        email,
        phone: invite.invitePhone,
        passwordHash: await hashPassword(input.password),
        timezone,
        role: "CAREGIVER"
      });
    }

    const duplicateLink = await prisma.caregiver.findFirst({
      where: {
        patientId: invite.patientId,
        caregiverId: caregiverUser.id,
        id: { not: invite.id }
      }
    });

    if (duplicateLink) {
      throw new AppError(
        "Caregiver is already linked to this patient",
        409,
        "CAREGIVER_ALREADY_ACCEPTED"
      );
    }

    const acceptedInvite = await prisma.caregiver.update({
      where: { id: invite.id },
      data: {
        caregiverId: caregiverUser.id,
        inviteName: caregiverUser.fullName,
        inviteToken: null,
        inviteExpiresAt: null,
        status: "ACTIVE",
        acceptedAt: new Date()
      },
      include: {
        caregiver: true,
        patient: true
      }
    });

    return {
      invite: acceptedInvite,
      caregiverUser
    };
  }
};
