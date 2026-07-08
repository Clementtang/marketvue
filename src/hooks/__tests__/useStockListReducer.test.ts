import { describe, it, expect } from "vitest";
import { stockListReducer, createInitialState } from "../useStockListReducer";
import { STOCK_LIST_CONFIG } from "../../config/constants";
import type { StockListAction, StockListState } from "../../types/stockList";

const createStateWithLists = (listCount: number): StockListState => {
  let state = createInitialState("Default");
  for (let i = 1; i < listCount; i++) {
    state = stockListReducer(state, {
      type: "CREATE_LIST",
      payload: { name: `List ${i}` },
    });
  }
  return state;
};

describe("createInitialState", () => {
  it("should create a single default list when called", () => {
    const state = createInitialState("我的清單");

    expect(state.lists).toHaveLength(1);
    expect(state.lists[0]).toMatchObject({
      id: STOCK_LIST_CONFIG.DEFAULT_LIST_ID,
      name: "我的清單",
      stocks: [],
      isDefault: true,
    });
    expect(state.activeListId).toBe(STOCK_LIST_CONFIG.DEFAULT_LIST_ID);
    expect(state.version).toBe(1);
  });
});

describe("stockListReducer", () => {
  describe("CREATE_LIST", () => {
    it("should append a new list and make it active when under the limit", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "CREATE_LIST",
        payload: { name: "Tech", stocks: ["AAPL"] },
      });

      expect(next.lists).toHaveLength(2);
      expect(next.lists[1].name).toBe("Tech");
      expect(next.lists[1].stocks).toEqual(["AAPL"]);
      expect(next.activeListId).toBe(next.lists[1].id);
      expect(next.version).toBe(state.version + 1);
    });

    it("should return the same state when the list limit is reached", () => {
      const state = createStateWithLists(STOCK_LIST_CONFIG.MAX_LISTS);

      const next = stockListReducer(state, {
        type: "CREATE_LIST",
        payload: { name: "Overflow" },
      });

      expect(next).toBe(state);
    });

    it("should truncate the list name when it exceeds the max length", () => {
      const longName = "x".repeat(STOCK_LIST_CONFIG.MAX_LIST_NAME_LENGTH + 10);

      const next = stockListReducer(createInitialState(), {
        type: "CREATE_LIST",
        payload: { name: longName },
      });

      expect(next.lists[1].name).toHaveLength(
        STOCK_LIST_CONFIG.MAX_LIST_NAME_LENGTH,
      );
    });

    it("should cap initial stocks at the per-list limit when too many are given", () => {
      const tooMany = Array.from(
        { length: STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST + 5 },
        (_, i) => `S${i}`,
      );

      const next = stockListReducer(createInitialState(), {
        type: "CREATE_LIST",
        payload: { name: "Big", stocks: tooMany },
      });

      expect(next.lists[1].stocks).toHaveLength(
        STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST,
      );
    });
  });

  describe("DELETE_LIST", () => {
    it("should remove the list when it is not the default", () => {
      const state = createStateWithLists(2);
      const targetId = state.lists[1].id;

      const next = stockListReducer(state, {
        type: "DELETE_LIST",
        payload: { id: targetId },
      });

      expect(next.lists).toHaveLength(1);
      expect(next.lists.find((l) => l.id === targetId)).toBeUndefined();
    });

    it("should return the same state when deleting the default list", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "DELETE_LIST",
        payload: { id: STOCK_LIST_CONFIG.DEFAULT_LIST_ID },
      });

      expect(next).toBe(state);
    });

    it("should return the same state when the list does not exist", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "DELETE_LIST",
        payload: { id: "no-such-list" },
      });

      expect(next).toBe(state);
    });

    it("should switch to the default list when deleting the active list", () => {
      const state = createStateWithLists(2);
      expect(state.activeListId).toBe(state.lists[1].id);

      const next = stockListReducer(state, {
        type: "DELETE_LIST",
        payload: { id: state.lists[1].id },
      });

      expect(next.activeListId).toBe(STOCK_LIST_CONFIG.DEFAULT_LIST_ID);
    });

    it("should keep the current active list when deleting an inactive list", () => {
      const state = createStateWithLists(3);
      const inactiveId = state.lists[1].id;

      const next = stockListReducer(state, {
        type: "DELETE_LIST",
        payload: { id: inactiveId },
      });

      expect(next.activeListId).toBe(state.activeListId);
    });
  });

  describe("RENAME_LIST", () => {
    it("should rename the list and truncate to max length when name is too long", () => {
      const state = createStateWithLists(2);
      const longName = "y".repeat(STOCK_LIST_CONFIG.MAX_LIST_NAME_LENGTH + 3);

      const next = stockListReducer(state, {
        type: "RENAME_LIST",
        payload: { id: state.lists[1].id, name: longName },
      });

      expect(next.lists[1].name).toHaveLength(
        STOCK_LIST_CONFIG.MAX_LIST_NAME_LENGTH,
      );
    });

    it("should return the same state when the list does not exist", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "RENAME_LIST",
        payload: { id: "ghost", name: "New Name" },
      });

      expect(next).toBe(state);
    });
  });

  describe("SWITCH_LIST", () => {
    it("should change the active list when the target exists", () => {
      const state = createStateWithLists(2);

      const next = stockListReducer(state, {
        type: "SWITCH_LIST",
        payload: { id: STOCK_LIST_CONFIG.DEFAULT_LIST_ID },
      });

      expect(next.activeListId).toBe(STOCK_LIST_CONFIG.DEFAULT_LIST_ID);
    });

    it("should return the same state when the target does not exist", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "SWITCH_LIST",
        payload: { id: "ghost" },
      });

      expect(next).toBe(state);
    });
  });

  describe("ADD_STOCK", () => {
    it("should add the stock to the active list when valid", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "ADD_STOCK",
        payload: { stock: "AAPL" },
      });

      expect(next.lists[0].stocks).toEqual(["AAPL"]);
      expect(next.version).toBe(state.version + 1);
    });

    it("should return the same state when the stock already exists", () => {
      let state = createInitialState();
      state = stockListReducer(state, {
        type: "ADD_STOCK",
        payload: { stock: "AAPL" },
      });

      const next = stockListReducer(state, {
        type: "ADD_STOCK",
        payload: { stock: "AAPL" },
      });

      expect(next).toBe(state);
    });

    it("should return the same state when the per-list stock limit is reached", () => {
      let state = createInitialState();
      for (let i = 0; i < STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST; i++) {
        state = stockListReducer(state, {
          type: "ADD_STOCK",
          payload: { stock: `S${i}` },
        });
      }

      const next = stockListReducer(state, {
        type: "ADD_STOCK",
        payload: { stock: "OVERFLOW" },
      });

      expect(next).toBe(state);
    });
  });

  describe("REMOVE_STOCK", () => {
    it("should remove the stock from the active list when present", () => {
      let state = createInitialState();
      state = stockListReducer(state, {
        type: "ADD_STOCK",
        payload: { stock: "AAPL" },
      });

      const next = stockListReducer(state, {
        type: "REMOVE_STOCK",
        payload: { stock: "AAPL" },
      });

      expect(next.lists[0].stocks).toEqual([]);
    });
  });

  describe("SET_STOCKS", () => {
    it("should replace stocks and cap at the per-list limit when too many are given", () => {
      const tooMany = Array.from(
        { length: STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST + 2 },
        (_, i) => `S${i}`,
      );

      const next = stockListReducer(createInitialState(), {
        type: "SET_STOCKS",
        payload: { stocks: tooMany },
      });

      expect(next.lists[0].stocks).toHaveLength(
        STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST,
      );
    });
  });

  describe("REORDER_STOCKS", () => {
    it("should apply the new order when reordering", () => {
      let state = createInitialState();
      state = stockListReducer(state, {
        type: "SET_STOCKS",
        payload: { stocks: ["A", "B", "C"] },
      });

      const next = stockListReducer(state, {
        type: "REORDER_STOCKS",
        payload: { stocks: ["C", "A", "B"] },
      });

      expect(next.lists[0].stocks).toEqual(["C", "A", "B"]);
    });

    it("should drop duplicate symbols when the payload contains them", () => {
      const next = stockListReducer(createInitialState(), {
        type: "REORDER_STOCKS",
        payload: { stocks: ["A", "A", "B"] },
      });

      expect(next.lists[0].stocks).toEqual(["A", "B"]);
    });
  });

  describe("SAVE_CURRENT_AS_NEW", () => {
    it("should copy the active list stocks into a new active list", () => {
      let state = createInitialState();
      state = stockListReducer(state, {
        type: "SET_STOCKS",
        payload: { stocks: ["AAPL", "TSLA"] },
      });

      const next = stockListReducer(state, {
        type: "SAVE_CURRENT_AS_NEW",
        payload: { name: "Copy" },
      });

      expect(next.lists).toHaveLength(2);
      expect(next.lists[1].stocks).toEqual(["AAPL", "TSLA"]);
      expect(next.activeListId).toBe(next.lists[1].id);
      // 複本必須是獨立陣列，改動不可影響原清單
      expect(next.lists[1].stocks).not.toBe(next.lists[0].stocks);
    });

    it("should return the same state when the list limit is reached", () => {
      const state = createStateWithLists(STOCK_LIST_CONFIG.MAX_LISTS);

      const next = stockListReducer(state, {
        type: "SAVE_CURRENT_AS_NEW",
        payload: { name: "Overflow" },
      });

      expect(next).toBe(state);
    });
  });

  describe("IMPORT_STATE", () => {
    it("should replace the entire state with the payload", () => {
      const imported = createInitialState("Imported");

      const next = stockListReducer(createInitialState(), {
        type: "IMPORT_STATE",
        payload: imported,
      });

      expect(next).toBe(imported);
    });
  });

  describe("immutability", () => {
    it("should not mutate the previous state when applying actions", () => {
      const state = createInitialState();
      const snapshot = JSON.parse(JSON.stringify(state));

      stockListReducer(state, {
        type: "ADD_STOCK",
        payload: { stock: "AAPL" },
      });
      stockListReducer(state, {
        type: "CREATE_LIST",
        payload: { name: "Tech" },
      });

      expect(state).toEqual(snapshot);
    });
  });

  describe("unknown action", () => {
    it("should return the same state when the action type is unrecognized", () => {
      const state = createInitialState();

      const next = stockListReducer(state, {
        type: "NOT_A_REAL_ACTION",
      } as unknown as StockListAction);

      expect(next).toBe(state);
    });
  });
});
