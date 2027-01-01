import { configureStore, createAsyncThunk } from "@reduxjs/toolkit";
import { mealReduser} from "./mealsSlice";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { db } from "../db";
import type { BaseProduct } from "../types";
// import { format } from "date-fns";
import { foodDatabase as staticFoodDatabase } from "../data";
import { weightReduser } from "./weightSlice";
import { themeReduser } from "./themeSlice";

// const offlineStorageMiddleware: Middleware = (storeApi) => (next) => async (action) => {
//   // Сначала пропускаем экшен дальше, чтобы Redux Toolkit обновил свой стейт!
//   const result = next(action);

//   // Теперь getState() вернет самый свежий, обновленный стейт
//   const state = storeApi.getState() as RootState;

//   if (addProduct.match(action) || deleteProduct.match(action)) {
//     // Определяем целевую дату на основе типа экшена
//     const targetDate = addProduct.match(action) ? action.payload.date : format(action.payload.selectedDate, "dd.MM.yy");

//     // Ищем обновленный день в стейте Редакса
//     const dayData = state.meal.productsData.find((p) => p.date === targetDate);

//     if (dayData) {
//       await db.product.put(dayData);
//     }
//   }

//   return result;
// };

// export const deleteProductOffline = createAsyncThunk(
//   "meal/deleteProductOffline",
//   async (payload: DeleteProductGroup, { getState }) => {
//     const { selectedDate, item } = payload;
//     const date = format(selectedDate, "dd.MM.yy");

//     const state = getState() as RootState;
//     const currentProducts = state.meal.productsData;

//     const updatedProducts = currentProducts.map((p) => {
//       if (p.date === date) {
//         return {
//           ...p,
//           items: p.items.filter((i) => String(i.id) !== String(item.id)),
//         };
//       }
//       return p;
//     });

//     const targetDay = updatedProducts.find((p) => p.date === date);
//     if (targetDay) {
//       await db.product.put(targetDay);
//     }

//     return updatedProducts;
//   }
// );

export const loadOfflineData = createAsyncThunk("meal/loadOfflineData", async () => {
  try {
    const offlineProducts = await db.product.toArray();
    let offlineFoodDb = await db.foodDatabase.toArray();
    const missingStaticProducts = staticFoodDatabase.filter(
      (staticProd) => !offlineFoodDb.some((offProd) => offProd.name === staticProd.name)
    );

    if (missingStaticProducts.length > 0) {
      try {
        await db.foodDatabase.bulkPut(missingStaticProducts);
        offlineFoodDb.push(...missingStaticProducts);
      } catch (dbError) {
        offlineFoodDb = [...offlineFoodDb, ...missingStaticProducts];
      }
    }

    return {
      products: offlineProducts.length > 0 ? offlineProducts : null,
      foodDatabase: offlineFoodDb,
    };
  } catch (globalError: any) {
    return {
      products: null,
      foodDatabase: staticFoodDatabase,
    };
  }
});

export const addProductToDatabaseOffline = createAsyncThunk(
  "meal/addProductToDatabaseOffline",
  async (newProduct: BaseProduct, { rejectWithValue }) => {
    try {
      await db.foodDatabase.put(newProduct);
      return newProduct;
    } catch (error: any) {
      console.error("Ошибка при сохранении в IndexedDB:", error);
      return rejectWithValue(error?.message || "Не удалось сохранить продукт");
    }
  }
);

export const deleteProductDatabaseOffline = createAsyncThunk(
  "meal/deleteProductDatabaseOffline",
  async (id: string, { rejectWithValue }) => {
    try {
      await db.foodDatabase.delete(id);
      return id;
    } catch (error: any) {
      console.error("Ошибка при удалении из IndexedDB:", error);
      return rejectWithValue(error?.message || "Не удалось удалить продукт");
    }
  }
);

const store = configureStore({
  reducer: {
    meal: mealReduser,
    weight: weightReduser,
    theme: themeReduser,
  },
  // middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(offlineStorageMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export default store;
