-- Sealed packs learn which product they are (Dec 7, 2026): the
-- tier & branch pack SKUs seal their digital draws into
-- member_sealed_packs just like the mystery pack's twins, and the
-- pack-opening experience renders each pack's own wrapper from
-- this id. Existing rows default to '' (mystery-pack twins).
ALTER TABLE `member_sealed_packs` ADD COLUMN `product_id` text DEFAULT '' NOT NULL;
