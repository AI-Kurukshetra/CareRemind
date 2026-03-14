-- CreateTable
CREATE TABLE "public"."prescription_images" (
    "id" UUID NOT NULL,
    "medicineId" UUID NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "contentType" VARCHAR(100) NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "dataUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prescription_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "prescription_images_medicineId_createdAt_idx" ON "public"."prescription_images"("medicineId", "createdAt");

-- AddForeignKey
ALTER TABLE "public"."prescription_images" ADD CONSTRAINT "prescription_images_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "public"."medicines"("id") ON DELETE CASCADE ON UPDATE CASCADE;
