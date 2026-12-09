-- CNIC image references are stored as private storage keys, never public URLs.
ALTER TABLE "User" ADD COLUMN "cnicFrontImage" TEXT;
ALTER TABLE "User" ADD COLUMN "cnicBackImage" TEXT;
