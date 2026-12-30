import { describe, it, expect, beforeEach } from "vitest";
import { Tile, Board } from "../frontend/util/poker_manager.js";

// ── Tile tests ──────────────────────────────────────────────────────────

describe("Tile", () => {
  let tile;

  beforeEach(() => {
    tile = new Tile(null, [0, 0], "AA", 0.005, "", []);
  });

  it("initialises with correct properties", () => {
    expect(tile.string).toBe("AA");
    expect(tile.pos).toEqual([0, 0]);
    expect(tile.percentage).toBe(0.005);
    expect(tile.selected).toBe(false);
    expect(tile.color).toBe("");
  });

  it("isSelected returns false by default", () => {
    expect(tile.isSelected()).toBe(false);
  });

  it("toggleSelected flips selection on then off", () => {
    tile.toggleSelected();
    expect(tile.isSelected()).toBe(true);
    tile.toggleSelected();
    expect(tile.isSelected()).toBe(false);
  });

  it("resetSelected clears selection", () => {
    tile.toggleSelected();
    expect(tile.isSelected()).toBe(true);
    tile.resetSelected();
    expect(tile.isSelected()).toBe(false);
  });
});

// ── Board tests ─────────────────────────────────────────────────────────

describe("Board", () => {
  let board;

  beforeEach(() => {
    board = new Board(13);
  });

  it("creates a 13×13 grid", () => {
    expect(board.grid.length).toBe(13);
    board.grid.forEach((row) => {
      expect(row.length).toBe(13);
    });
  });

  it("labels pairs on the diagonal, suited hands above it and offsuit below", () => {
    const ranks = "AKQJT98765432";
    board.grid.forEach((row, i) => {
      row.forEach((tile, j) => {
        const expected =
          i === j ? ranks[i] + ranks[i]
          : i < j ? ranks[i] + ranks[j] + "s"
          : ranks[j] + ranks[i] + "o";
        expect(tile.string).toBe(expected);
      });
    });
  });

  it("gives every hand its own slider percentage", () => {
    expect(Object.keys(board.percentage_table).length).toBe(169);
    expect(board.percentage_table.K7s).toBe(0.21);
    expect(board.percentage_table.K7o).toBe(0.345);
  });

  it.each(["K7", "K6", "K5", "K4", "K3", "K2"])(
    "%s has 4 suited and 12 offsuit combinations",
    (ranks) => {
      const combos = (label) => {
        const fresh = new Board(13);
        fresh.grid.flat().find((t) => t.string === label).toggleSelected();
        return fresh.createPossibleHandsFromSelectedHands([]);
      };
      expect(combos(ranks + "s")).toBe(4);
      expect(combos(ranks + "o")).toBe(12);
    },
  );

  it("no tiles are selected by default", () => {
    board.selectedHands();
    expect(board.selected.length).toBe(0);
  });

  it("sliderChange selects tiles at or below the given percentage", () => {
    // AA has percentage 0.005 — the lowest
    board.sliderChange(0.005);
    board.selectedHands();
    expect(board.selected).toContain("AA");
    // AKo has 0.050 — should NOT be selected at 0.005
    expect(board.selected).not.toContain("AKo");
  });

  it("sliderChange at 1.0 selects every tile", () => {
    board.sliderChange(1.0);
    board.selectedHands();
    expect(board.selected.length).toBe(169);
  });

  it("sliderChange at 0 selects nothing", () => {
    board.sliderChange(0);
    board.selectedHands();
    expect(board.selected.length).toBe(0);
  });

  it("createPossibleHandsFromSelectedHands returns a count", () => {
    // Select just AA (pocket aces) — should yield 6 combos (4 choose 2)
    board.sliderChange(0.005);
    const count = board.createPossibleHandsFromSelectedHands([]);
    expect(count).toBe(6);
    expect(board.listOfHands.length).toBe(6);
  });

  it("createPossibleHandsFromSelectedHands respects dead cards", () => {
    board.sliderChange(0.005); // only AA selected
    // Remove Ah — now only 3 combos from {As, Ad, Ac}
    const count = board.createPossibleHandsFromSelectedHands(["Ah"]);
    expect(count).toBe(3);
  });

  it("createPossibleHandsFromSelectedHands with suited hands", () => {
    // Slider at 0.035 selects all hands with percentage <= 0.035
    // This includes AA(0.005), KK(0.010), QQ(0.015), JJ(0.020),
    // TT(0.025), 99(0.030), 88(0.035), AKs(0.035) — more than just AA+AKs
    board.sliderChange(0.035);
    board.selectedHands();
    expect(board.selected).toContain("AA");
    expect(board.selected).toContain("AKs");
    const count = board.createPossibleHandsFromSelectedHands([]);
    // Multiple hands selected, so combo count will be > 10
    expect(count).toBeGreaterThan(10);
    expect(board.listOfHands.length).toBe(count);
  });
});
