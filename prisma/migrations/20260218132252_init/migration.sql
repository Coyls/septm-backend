-- CreateEnum
CREATE TYPE "ExtensionId" AS ENUM ('VANILLA', 'LEADER', 'CITIES', 'ARMADA', 'EDIFICE', 'GRAND_PROJECT', 'BABEL', 'WONDER_PACK');

-- CreateEnum
CREATE TYPE "WonderId" AS ENUM ('OLYMPIA', 'EPHESOS', 'GIZAH', 'BABYLON', 'ALEXANDRIA', 'HALIKARNASSOS', 'RHODOS', 'BYZANTIUM', 'PETRA', 'MANNEKEN_PIS', 'ABU_SIMBEL', 'STONEHENGE', 'THE_GREAT_WALL', 'ROMA', 'UR', 'CARTHAGE', 'SIRACUSA');

-- CreateEnum
CREATE TYPE "PointTypeId" AS ENUM ('COIN', 'WONDER', 'LAND_WAR', 'ARMADA_WAR', 'COMMERCE', 'CIVIL', 'SCIENTIST', 'GUILD', 'LEADER', 'CITIES', 'ARMADA', 'EDIFICE', 'GRAND_PROJECT', 'BABEL');

-- CreateEnum
CREATE TYPE "Side" AS ENUM ('A', 'B');

-- CreateEnum
CREATE TYPE "GameStatus" AS ENUM ('STARTED', 'FINISHED');

-- CreateEnum
CREATE TYPE "FriendRequestStatus" AS ENUM ('PENDING', 'ACCEPTED');

-- CreateTable
CREATE TABLE "game_extensions" (
    "game_id" TEXT NOT NULL,
    "extension_id" "ExtensionId" NOT NULL,

    CONSTRAINT "game_extensions_pkey" PRIMARY KEY ("game_id","extension_id")
);

-- CreateTable
CREATE TABLE "wonder_side_extensions" (
    "wonder_id" "WonderId" NOT NULL,
    "side" "Side" NOT NULL,
    "extension_id" "ExtensionId" NOT NULL,

    CONSTRAINT "wonder_side_extensions_pkey" PRIMARY KEY ("wonder_id","side","extension_id")
);

-- CreateTable
CREATE TABLE "user_friends" (
    "user_id" TEXT NOT NULL,
    "friend_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_friends_pkey" PRIMARY KEY ("user_id","friend_id")
);

-- CreateTable
CREATE TABLE "players" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "user_id" TEXT,
    "wonder_id" "WonderId" NOT NULL,
    "side" "Side" NOT NULL DEFAULT 'A',
    "game_id" TEXT NOT NULL,
    "coins" INTEGER,
    "unknown_email" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "extensions" (
    "id" "ExtensionId" NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "extensions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wonders" (
    "id" "WonderId" NOT NULL,
    "name" TEXT NOT NULL,
    "extension_id" "ExtensionId" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wonders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wonder_sides" (
    "side" "Side" NOT NULL,
    "wonder_id" "WonderId" NOT NULL,

    CONSTRAINT "wonder_sides_pkey" PRIMARY KEY ("wonder_id","side")
);

-- CreateTable
CREATE TABLE "games" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "GameStatus" NOT NULL DEFAULT 'STARTED',
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "points" (
    "id" TEXT NOT NULL,
    "player_id" TEXT NOT NULL,
    "point_type_id" "PointTypeId" NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "point_types" (
    "id" "PointTypeId" NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "extension_id" "ExtensionId" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "point_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "email_verified" TIMESTAMP(3),
    "image" TEXT,
    "password_hash" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "friend_requests" (
    "sender_id" TEXT NOT NULL,
    "receiver_id" TEXT NOT NULL,
    "status" "FriendRequestStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "friend_requests_pkey" PRIMARY KEY ("sender_id","receiver_id")
);

-- CreateIndex
CREATE INDEX "user_friends_friend_id_idx" ON "user_friends"("friend_id");

-- CreateIndex
CREATE UNIQUE INDEX "extensions_id_key" ON "extensions"("id");

-- CreateIndex
CREATE UNIQUE INDEX "wonders_id_key" ON "wonders"("id");

-- CreateIndex
CREATE UNIQUE INDEX "wonders_name_key" ON "wonders"("name");

-- CreateIndex
CREATE UNIQUE INDEX "games_slug_key" ON "games"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "point_types_id_key" ON "point_types"("id");

-- CreateIndex
CREATE UNIQUE INDEX "point_types_order_key" ON "point_types"("order");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "game_extensions" ADD CONSTRAINT "game_extensions_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_extensions" ADD CONSTRAINT "game_extensions_extension_id_fkey" FOREIGN KEY ("extension_id") REFERENCES "extensions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wonder_side_extensions" ADD CONSTRAINT "wonder_side_extensions_wonder_id_side_fkey" FOREIGN KEY ("wonder_id", "side") REFERENCES "wonder_sides"("wonder_id", "side") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wonder_side_extensions" ADD CONSTRAINT "wonder_side_extensions_extension_id_fkey" FOREIGN KEY ("extension_id") REFERENCES "extensions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_friends" ADD CONSTRAINT "user_friends_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_friends" ADD CONSTRAINT "user_friends_friend_id_fkey" FOREIGN KEY ("friend_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_wonder_id_fkey" FOREIGN KEY ("wonder_id") REFERENCES "wonders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wonders" ADD CONSTRAINT "wonders_extension_id_fkey" FOREIGN KEY ("extension_id") REFERENCES "extensions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wonder_sides" ADD CONSTRAINT "wonder_sides_wonder_id_fkey" FOREIGN KEY ("wonder_id") REFERENCES "wonders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "points" ADD CONSTRAINT "points_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "points" ADD CONSTRAINT "points_point_type_id_fkey" FOREIGN KEY ("point_type_id") REFERENCES "point_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "point_types" ADD CONSTRAINT "point_types_extension_id_fkey" FOREIGN KEY ("extension_id") REFERENCES "extensions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friend_requests" ADD CONSTRAINT "friend_requests_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friend_requests" ADD CONSTRAINT "friend_requests_receiver_id_fkey" FOREIGN KEY ("receiver_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
