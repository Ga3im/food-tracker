import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { MealEntry, MealType, DailyGoalsType, DeleteProductGroup, ProductGroup, BaseProduct } from "../types";
import { format } from "date-fns";
import { addProductToDatabaseOffline, deleteProductDatabaseOffline, loadOfflineData } from ".";
// import { addProductToDatabaseOffline, deleteProductDatabaseOffline, deleteProductOffline, loadOfflineData } from ".";

export const initialFormState: MealEntry = {
  meal: "",
  id: "",
  productName: "",
  weight: "",
  proteins: "",
  fats: "",
  carbs: "",
  calories: "",
};

export type MealStateType = {
  product: MealEntry;
  productsData: ProductGroup;
  databaseProducts: BaseProduct[] | null;
  dailyGoals: DailyGoalsType;
  editedProduct: MealEntry | null;
  isDirectInput: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  selectedDate: Date | string;
  copiedProduct: MealEntry | null;
  searchedProducts: ProductGroup | null;
};

const initialState: MealStateType = {
  product: initialFormState,
  editedProduct: null,
  copiedProduct: null,
  productsData: JSON.parse(localStorage.getItem("productsData") ?? "{}"),
  databaseProducts: null,
  dailyGoals: { proteins: 0, fats: 0, carbs: 0, calories: 0 },
  isDirectInput: false,
  status: "idle",
  selectedDate: new Date(),
  searchedProducts: null,
};

export const mealSlice = createSlice({
  name: "meal",
  initialState,
  reducers: {
    addProduct: (
      state,
      action: PayloadAction<{
        date: string;
        product: MealEntry;
        meal: MealType;
      }>
    ) => {
      const { date, product, meal } = action.payload;
      const calculatedProduct = {
        ...product,
        meal: meal,
        id: crypto.randomUUID(),
        proteins: state.isDirectInput
          ? product.proteins
          : Number((+product.proteins * (0.01 * +product.weight)).toFixed(1)),
        fats: state.isDirectInput ? product.fats : Number((+product.fats * (0.01 * +product.weight)).toFixed(1)),
        carbs: state.isDirectInput ? product.carbs : Number((+product.carbs * (0.01 * +product.weight)).toFixed(1)),
        calories: state.isDirectInput ? product.calories : Math.round(+product.calories * (0.01 * +product.weight)),
      };
      if (!state.productsData[date]) {
        state.productsData[date] = [calculatedProduct];
      } else {
        state.productsData[date].push(calculatedProduct);
      }

      localStorage.setItem("productsData", JSON.stringify(state.productsData));
    },
    updateProduct: (
      state,
      action: PayloadAction<{
        updatedProduct: MealEntry;
        date: string;
        meal: MealType;
      }>
    ) => {
      const { updatedProduct, date, meal } = action.payload;

      const calculatedProduct = {
        ...updatedProduct,
        meal: meal,
        proteins: state.isDirectInput
          ? updatedProduct.proteins
          : Number((+updatedProduct.proteins * (0.01 * +updatedProduct.weight)).toFixed(1)),
        fats: state.isDirectInput
          ? updatedProduct.fats
          : Number((+updatedProduct.fats * (0.01 * +updatedProduct.weight)).toFixed(1)),
        carbs: state.isDirectInput
          ? updatedProduct.carbs
          : Number((+updatedProduct.carbs * (0.01 * +updatedProduct.weight)).toFixed(1)),
        calories: state.isDirectInput
          ? updatedProduct.calories
          : Math.round(+updatedProduct.calories * (0.01 * +updatedProduct.weight)),
      };

      if (state.productsData[date]) {
        const itemIndex = state.productsData[date].findIndex((item) => item.id === updatedProduct.id);

        if (itemIndex !== -1) {
          state.productsData[date][itemIndex] = calculatedProduct;
          localStorage.setItem("productsData", JSON.stringify(state.productsData));
        }
      }
      state.editedProduct = null;
    },
    copyProduct: (state, action: PayloadAction<MealEntry>) => {
      const copiedProduct = action.payload as MealEntry;
      const proteins = Number((100 * +copiedProduct.proteins) / +copiedProduct.weight).toFixed(1);
      const fats = Number((100 * +copiedProduct.fats) / +copiedProduct.weight).toFixed(1);
      const carbs = Number((100 * +copiedProduct.carbs) / +copiedProduct.weight).toFixed(1);
      const calories = (100 * +copiedProduct.calories) / +copiedProduct.weight;

      state.copiedProduct = {
        ...copiedProduct,
        productName: copiedProduct.productName,
        weight: copiedProduct.weight,
        proteins: proteins,
        fats: fats,
        carbs: carbs,
        calories: Math.round(calories),
      };
    },
    pasteProduct: (state) => {
      state.copiedProduct = null;
    },
    deleteProduct: (state, action: PayloadAction<DeleteProductGroup>) => {
      const { selectedDate, item } = action.payload;
      const date = format(selectedDate, "dd.MM.yy");
      state.productsData[date] = state.productsData[date].filter((i) => i.id !== item.id);
      localStorage.setItem("productsData", JSON.stringify(state.productsData));
      state.editedProduct = null;
    },
    cancelEdit: (state) => {
      state.editedProduct = null;
    },
    editProduct: (state, action: PayloadAction<MealEntry>) => {
      const editedProduct = action.payload;

      const calculatedProduct = {
        ...editedProduct,
        proteins: state.isDirectInput
          ? editedProduct.proteins
          : Number(((+editedProduct.proteins * 100) / +editedProduct.weight).toFixed(1)),
        fats: state.isDirectInput
          ? editedProduct.fats
          : Number(((+editedProduct.fats * 100) / +editedProduct.weight).toFixed(1)),
        carbs: state.isDirectInput
          ? editedProduct.carbs
          : Number(((+editedProduct.carbs * 100) / +editedProduct.weight).toFixed(1)),
        calories: state.isDirectInput
          ? editedProduct.calories
          : Math.round((+editedProduct.calories * 100) / +editedProduct.weight),
      };

      state.editedProduct = calculatedProduct;
    },
    setProduct: (state, action: PayloadAction<MealEntry>) => {
      state.product = action.payload;
    },
    setDailyGoals: (state, action: PayloadAction<DailyGoalsType>) => {
      state.dailyGoals = action.payload;
    },
    setEdittingProduct: (state, action: PayloadAction<MealEntry | null>) => {
      state.editedProduct = action.payload;
    },
    setIsDirectInput: (state, action: PayloadAction<boolean>) => {
      state.isDirectInput = action.payload;
    },
    setSelectedDate: (state, action: PayloadAction<Date | string>) => {
      state.selectedDate = action.payload;
    },
    productSearch: (state, action: PayloadAction<string>) => {
      const normalize = (str: string) => (str ?? "").toLowerCase().replace(/ё/g, "е").trim();

      const query = normalize(action.payload);

      // Если строка поиска пустая — очищаем результаты в null, как у вас в типах
      if (!query) {
        state.searchedProducts = null;
        return;
      }

      const queryWords = query.split(/\s+/);

      const filteredEntries = Object.entries(state.productsData ?? {})
        .map(([date, products]) => {
          if (!Array.isArray(products)) return null;

          const matchedProducts = products.filter((item) => {
            const name = normalize(item.productName);
            return queryWords.every((word) => name.includes(word));
          });

          if (matchedProducts.length === 0) {
            return null;
          }

          return [date, matchedProducts] as const;
        })
        .filter((entry): entry is [string, MealEntry[]] => entry !== null);

      state.searchedProducts = Object.fromEntries(filteredEntries);
    },
  },
  extraReducers: (builder) => {
    builder
      // --- ЗАГРУЗКА ДАННЫХ ПРИ СТАРТЕ ПРИЛОЖЕНИЯ ---
      .addCase(loadOfflineData.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadOfflineData.fulfilled, (state, action) => {
        state.status = "succeeded";

        // Если в IndexedDB есть сохраненный дневник, перезаписываем стейт
        if (action.payload.products) {
          // state.productsData = action.payload.products;
        }

        // Наполняем справочник продуктов данными (больше никакой any-типизации!)
        if (action.payload.foodDatabase) {
          state.databaseProducts = action.payload.foodDatabase;
        }
      })
      .addCase(loadOfflineData.rejected, (state) => {
        state.status = "failed";
      })

      // --- УПРАВЛЕНИЕ СПРАВОЧНИКОМ ПРОДУКТОВ (БАЗОЙ) ---
      // Успешное добавление нового продукта в справочник
      .addCase(addProductToDatabaseOffline.fulfilled, (state, action) => {
        if (!state.databaseProducts) {
          state.databaseProducts = [];
        }
        state.databaseProducts.push(action.payload);
      })
      // Успешное удаление продукта из справочника по ID
      .addCase(deleteProductDatabaseOffline.fulfilled, (state, action) => {
        const deletedProductId = action.payload; // Получаем ID удаленного продукта

        if (state.databaseProducts) {
          state.databaseProducts = state.databaseProducts.filter((item) => item.id !== deletedProductId);
        }
      });
  },
});

export const {
  addProduct,
  updateProduct,
  copyProduct,
  pasteProduct,
  deleteProduct,
  cancelEdit,
  editProduct,
  setProduct,
  setDailyGoals,
  setEdittingProduct,
  setIsDirectInput,
  setSelectedDate,
  productSearch,
} = mealSlice.actions;
export const mealReduser = mealSlice.reducer;
