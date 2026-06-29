import { describe, it, expect } from 'vitest'
import { createInteractivePGNBoard } from '../chessboardsvg/InteractivePGN'

const SIMPLE_PGN = '1.e4 e5 2.Nf3 Nc6'
const BOARD_OPTS = { drawCoordinates: false }

function bgAnnotations(container: HTMLElement) {
  return container.querySelector('[data-group="annotations-bg"]')!
}

function fgAnnotations(container: HTMLElement) {
  return container.querySelector('[data-group="annotations-fg"]')!
}

function getNavButtons(container: HTMLElement) {
  const btns = container.querySelectorAll<HTMLButtonElement>('button.chess-pgn-btn')
  return {
    first: btns[0],
    prev: btns[1],
    next: btns[2],
    last: btns[3],
  }
}

describe('createInteractivePGNBoard', () => {
  it('renders a container element', () => {
    // Scenario: The interactive board is wrapped in an HTMLElement container
    // Given: a PGN string and board options
    // When: createInteractivePGNBoard is called
    // Then: an HTMLElement is returned
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, undefined, 'none', 320, false)
    expect(el).toBeInstanceOf(HTMLElement)
  })

  it('has 4 navigation buttons', () => {
    // Scenario: The board renders first, previous, next, and last navigation controls
    // Given: a freshly created interactive board
    // When: the container is queried for nav buttons
    // Then: exactly 4 buttons with class chess-pgn-btn are present
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, undefined, 'none', 320, false)
    const btns = el.querySelectorAll('button.chess-pgn-btn')
    expect(btns).toHaveLength(4)
  })

  it('first and prev buttons are disabled at start (ply 0 default)', () => {
    // Scenario: Navigation backwards is disabled when the board is at the starting position
    // Given: an interactive board initialised at ply 0
    // When: button disabled states are inspected
    // Then: first and prev are disabled; next and last are enabled
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false)
    const { first, prev, next, last } = getNavButtons(el)
    expect(first.disabled).toBe(true)
    expect(prev.disabled).toBe(true)
    expect(next.disabled).toBe(false)
    expect(last.disabled).toBe(false)
  })

  it('next and last buttons are disabled at final ply', () => {
    // Scenario: Navigation forwards is disabled when the board is at the final move
    // Given: an interactive board initialised at the last ply (ply 4 for a 4-half-move game)
    // When: button disabled states are inspected
    // Then: next and last are disabled; first and prev are enabled
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 4, 'none', 320, false)
    const { first, prev, next, last } = getNavButtons(el)
    expect(first.disabled).toBe(false)
    expect(prev.disabled).toBe(false)
    expect(next.disabled).toBe(true)
    expect(last.disabled).toBe(true)
  })

  it('clicking next advances move info text', () => {
    // Scenario: Clicking the next button advances the board by one half-move
    // Given: an interactive board at ply 0 showing "Starting position"
    // When: the next button is clicked
    // Then: the move info text updates to show the first move (e4)
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false)
    const moveInfo = el.querySelector<HTMLElement>('.chess-pgn-move-info')
    expect(moveInfo?.textContent).toContain('Starting position')

    const { next } = getNavButtons(el)
    next.click()
    expect(moveInfo?.textContent).toContain('e4')
  })

  it('clicking last then first returns to start', () => {
    // Scenario: The first button returns the board to the starting position from any ply
    // Given: an interactive board at ply 0
    // When: last is clicked (jumping to final move), then first is clicked
    // Then: the move info text returns to "Starting position"
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false)
    const moveInfo = el.querySelector<HTMLElement>('.chess-pgn-move-info')
    const { first, last } = getNavButtons(el)

    last.click()
    expect(moveInfo?.textContent).not.toContain('Starting position')

    first.click()
    expect(moveInfo?.textContent).toContain('Starting position')
  })

  it('ArrowRight key advances position', () => {
    // Scenario: The ArrowRight keyboard shortcut advances the board by one half-move
    // Given: an interactive board at ply 0
    // When: a keydown event with key='ArrowRight' is dispatched on the container
    // Then: the move info text updates to show the first move (e4)
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false)
    const moveInfo = el.querySelector<HTMLElement>('.chess-pgn-move-info')
    expect(moveInfo?.textContent).toContain('Starting position')

    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    expect(moveInfo?.textContent).toContain('e4')
  })

  it('ArrowLeft key goes back', () => {
    // Scenario: The ArrowLeft keyboard shortcut steps the board back by one half-move
    // Given: an interactive board at ply 1 showing move 'e4'
    // When: a keydown event with key='ArrowLeft' is dispatched on the container
    // Then: the move info text returns to "Starting position"
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 1, 'none', 320, false)
    const moveInfo = el.querySelector<HTMLElement>('.chess-pgn-move-info')
    expect(moveInfo?.textContent).toContain('e4')

    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    expect(moveInfo?.textContent).toContain('Starting position')
  })

  it('renders an SVG board inside the container', () => {
    // Scenario: The interactive board includes an SVG chess diagram
    // Given: a freshly created interactive board
    // When: the container is queried for SVG elements
    // Then: at least one SVG element is present
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, undefined, 'none', 320, false)
    const svgs = el.querySelectorAll('svg')
    expect(svgs.length).toBeGreaterThan(0)
  })

  it('clamps to last ply when initialPly exceeds game length', () => {
    // Scenario: A ply beyond the end of the game starts the board at the final position
    // Given: a PGN with 4 half-moves and an initial ply of 99
    // When: createInteractivePGNBoard is called
    // Then: the board renders without error and next/last buttons are disabled (at final ply)
    const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 99, 'none', 320, false)
    const { next, last } = getNavButtons(el)
    expect(next.disabled).toBe(true)
    expect(last.disabled).toBe(true)
  })

  describe('show-move in interactive board', () => {
    it('show-move: squares highlights the last move squares', () => {
      // Scenario: The show-move option works in interactive mode as well as static PGN
      // Given: an interactive board at ply 1 with show-move='squares'
      // When: the board is rendered
      // Then: the background annotations group has children (the from/to square highlights)
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 1, 'squares', 320, false)
      expect(bgAnnotations(el).children.length).toBeGreaterThan(0)
    })

    it('show-move: arrow adds a highlight and an arrow', () => {
      // Scenario: The 'arrow' mode draws both highlights and an arrow for the last move in interactive mode
      // Given: an interactive board at ply 1 with show-move='arrow'
      // When: the board is rendered
      // Then: background annotations has highlights AND foreground annotations has the arrow path
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 1, 'arrow', 320, false)
      expect(bgAnnotations(el).children.length).toBeGreaterThan(0)
      expect(fgAnnotations(el).children.length).toBeGreaterThan(0)
    })
  })

  describe('checkmate detection', () => {
    // Fool's Mate — shortest possible checkmate: white king on e1 is mated after 2...Qh4#
    const FOOLS_MATE = '1.f3 e5 2.g4 Qh4#'

    it('renders automatic checkmate icon at the final ply of a checkmate game', () => {
      // Scenario: When a game ends in checkmate the mated king's square automatically gets a checkmate icon
      // Given: an interactive board of Fool's Mate at ply 4 (the final move, checkmate)
      // When: the board is rendered at the checkmate position
      // Then: the foreground annotations group has at least one child (the automatic checkmate icon)
      const el = createInteractivePGNBoard(FOOLS_MATE, BOARD_OPTS, 4, 'none', 320, false)
      expect(fgAnnotations(el).children.length).toBeGreaterThan(0)
    })

    it('no automatic checkmate icon before the checkmate ply', () => {
      // Scenario: The automatic checkmate icon must not appear before the position actually is checkmate
      // Given: an interactive board of Fool's Mate initialised at ply 3 (one before checkmate)
      // When: the board is rendered
      // Then: the foreground annotations group is empty (no checkmate yet, no user annotations)
      const el = createInteractivePGNBoard(FOOLS_MATE, BOARD_OPTS, 3, 'none', 320, false)
      expect(fgAnnotations(el).children.length).toBe(0)
    })
  })

  describe('annotations', () => {
    const HIGHLIGHT_ANN = [{ type: 'highlight' as const, square: 'e5', color: 'green' as const }]

    it('renders annotation highlight at the target ply', () => {
      // Scenario: Annotations appear in the SVG only when the board is at the target ply
      // Given: an interactive board with a highlight on e5, target ply=2, starting at ply 2
      // When: the board is rendered at ply 2 (the target)
      // Then: the background annotations group has at least one child (the highlight rect)
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 2, 'none', 320, false, false, HIGHLIGHT_ANN)
      expect(bgAnnotations(el).children.length).toBeGreaterThan(0)
    })

    it('hides annotations when navigated away from the target ply', () => {
      // Scenario: Navigating away from the target ply removes annotations from the board
      // Given: an interactive board with a highlight, target ply=2, starting at ply 2
      // When: the previous button is clicked (navigating to ply 1)
      // Then: the background annotations group is empty (no show-move highlights either)
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 2, 'none', 320, false, false, HIGHLIGHT_ANN)
      const prev = el.querySelector<HTMLButtonElement>('button.chess-pgn-btn:nth-of-type(2)')!
      prev.click()
      expect(bgAnnotations(el).children.length).toBe(0)
    })

    it('renders annotations when clamped ply exceeds game length', () => {
      // Scenario: An out-of-range ply clamps to last ply and annotations still render
      // Given: a board with ply=99 (clamped to 4) and a highlight annotation
      // When: the board is rendered at the clamped final ply
      // Then: the annotation is visible (targetPly matches the clamped currentPly)
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 99, 'none', 320, false, false, HIGHLIGHT_ANN)
      expect(bgAnnotations(el).children.length).toBeGreaterThan(0)
    })

    it('renders annotations at last ply when no ply specified', () => {
      // Scenario: Omitting ply pins annotations to the final move of the game
      // Given: an interactive board with no ply specified and a highlight annotation
      // When: the board is navigated to the last ply
      // Then: the annotation is visible; at any other ply it is hidden
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, undefined, 'none', 320, false, false, HIGHLIGHT_ANN)
      const { last, prev } = getNavButtons(el)
      last.click()
      expect(bgAnnotations(el).children.length).toBeGreaterThan(0)
      prev.click()
      expect(bgAnnotations(el).children.length).toBe(0)
    })

    it('renders icon annotation in the foreground group at the target ply', () => {
      // Scenario: An icon annotation (move-quality badge) is rendered above the pieces at the target ply
      // Given: an interactive board at ply 2 with a 'brilliant' icon annotation on e5
      // When: the board is rendered at ply 2 (the target)
      // Then: the foreground annotations group has at least one child (the icon)
      const ICON_ANN = [{ type: 'icon' as const, square: 'e5', icon: 'brilliant' }]
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 2, 'none', 320, false, false, ICON_ANN)
      expect(fgAnnotations(el).children.length).toBeGreaterThan(0)
    })

    it('renders shape annotation in the foreground group at the target ply', () => {
      // Scenario: A shape annotation (circle/square/squircle) is rendered above the pieces at the target ply
      // Given: an interactive board at ply 2 with a circle shape annotation on e5
      // When: the board is rendered at ply 2 (the target)
      // Then: the foreground annotations group has at least one child (the shape)
      const SHAPE_ANN = [{ type: 'shape' as const, square: 'e5', shape: 'circle' as const, color: 'green' as const }]
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 2, 'none', 320, false, false, SHAPE_ANN)
      expect(fgAnnotations(el).children.length).toBeGreaterThan(0)
    })
  })

  describe('move list panel', () => {
    it('renders .chess-move-list when showMoveList=true', () => {
      // Scenario: The optional move list panel is rendered when requested
      // Given: an interactive board created with showMoveList=true
      // When: the container is queried for the move list element
      // Then: an element with class chess-move-list is present
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false, true)
      const panel = el.querySelector('.chess-move-list')
      expect(panel).not.toBeNull()
    })

    it('move list has SAN buttons for each half-move', () => {
      // Scenario: The move list contains one clickable button per half-move in the game
      // Given: a PGN with 4 half-moves and showMoveList=true
      // When: the container is queried for data-ply buttons
      // Then: exactly 4 buttons are present
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false, true)
      const moveBtns = el.querySelectorAll('button[data-ply]')
      expect(moveBtns).toHaveLength(4)
    })

    it('clicking a move list button jumps to that ply', () => {
      // Scenario: Clicking a move list button navigates directly to the corresponding ply
      // Given: an interactive board at ply 0 with the move list visible
      // When: the button for ply 2 (1...e5) is clicked
      // Then: the move info text shows 'e5'
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 0, 'none', 320, false, true)
      const moveInfo = el.querySelector<HTMLElement>('.chess-pgn-move-info')
      const btn = el.querySelector<HTMLButtonElement>('button[data-ply="2"]')
      btn?.click()
      expect(moveInfo?.textContent).toContain('e5')
    })

    it('current move button gets chess-move-btn-current class', () => {
      // Scenario: The move list highlights the button corresponding to the current ply
      // Given: an interactive board initialised at ply 1
      // When: the button for ply 1 is inspected
      // Then: it carries the class chess-move-btn-current
      const el = createInteractivePGNBoard(SIMPLE_PGN, BOARD_OPTS, 1, 'none', 320, false, true)
      const currentBtn = el.querySelector<HTMLButtonElement>('button[data-ply="1"]')
      expect(currentBtn?.classList.contains('chess-move-btn-current')).toBe(true)
    })
  })
})
