import { expect, test } from "@playwright/test";
import { beers, packPrice } from "../data/beers";
import { cartTotals, packSubtotal, useKilnhouseStore } from "../store/useKilnhouseStore";

test("six-pack rounding and totals stay correct for different mixes", () => {
  const oneOfEach = beers.map((beer) => beer.id);
  const onlyTide = Array(6).fill("tide") as string[];
  expect(packSubtotal(oneOfEach)).toBe(1360);
  expect(packPrice(packSubtotal(oneOfEach))).toBe(1199);
  expect(packSubtotal(onlyTide)).toBe(1140);
  expect(packPrice(packSubtotal(onlyTide))).toBe(1009);

  const totals = cartTotals({ ember: 2 }, [
    { id: "mixed", items: oneOfEach, quantity: 2 },
    { id: "tide", items: onlyTide, quantity: 1 },
  ]);
  expect(totals).toEqual({ count: 20, regular: 4340, total: 3887, savings: 453 });
});

test("pack price rejects invalid values", () => {
  expect(packPrice(0)).toBe(0);
  expect(packPrice(Number.NaN)).toBe(0);
  expect(packPrice(-100)).toBe(0);
});

test("cart preserves the discounted pack as a distinct quantity-adjustable line", () => {
  const store = useKilnhouseStore;
  const items = beers.map((beer) => beer.id);
  store.getState().clear();
  expect(store.getState().addPack(items.slice(0, 5))).toBe(false);
  expect(store.getState().addPack(items)).toBe(true);
  expect(store.getState().addPack([...items].reverse())).toBe(true);
  store.getState().add("ember");
  expect(store.getState().packs).toHaveLength(1);
  expect(cartTotals(store.getState().cart, store.getState().packs).total).toBe(2638);
  const line = store.getState().packs[0];
  store.getState().setPackQuantity(line.id, 1);
  expect(cartTotals(store.getState().cart, store.getState().packs).total).toBe(1439);
  store.getState().setPackQuantity(line.id, 0);
  expect(cartTotals(store.getState().cart, store.getState().packs).total).toBe(240);
  store.getState().clear();
});
