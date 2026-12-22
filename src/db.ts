import Dexie, { type EntityTable } from "dexie";
import type { ProductGroup, BaseProduct } from "./types";

export const db = new Dexie("NutritionDatabase") as Dexie & {
  product: EntityTable<ProductGroup, "date">;
  foodDatabase: EntityTable<BaseProduct, "id">;
};

db.version(2).stores({
  product: "date",
  foodDatabase: "id",
});
