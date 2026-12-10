-- AlterEnum
ALTER TYPE "TxType" ADD VALUE 'BONUS';
ALTER TYPE "TxType" ADD VALUE 'REFUND';

-- AlterTable
ALTER TABLE "User" ADD COLUMN "closedAt" TIMESTAMP(3),
ADD COLUMN "purchasesPaused" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN "refundStatus" TEXT;
