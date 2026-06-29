import { describe, it, expect } from 'vitest'
import * as Pieces from '../chessboardsvg/Pieces'
import { SVGChessboard } from '../chessboardsvg/index'

const ALL_PIECES = Object.entries(Pieces) as [string, string][]

describe('piece artwork', () => {
  it('exports all twelve pieces', () => {
    // Scenario: Every white and black piece type has artwork
    expect(ALL_PIECES.map(([name]) => name).sort()).toEqual([
      'BLACK_BISHOP', 'BLACK_KING', 'BLACK_KNIGHT', 'BLACK_PAWN', 'BLACK_QUEEN', 'BLACK_ROOK',
      'WHITE_BISHOP', 'WHITE_KING', 'WHITE_KNIGHT', 'WHITE_PAWN', 'WHITE_QUEEN', 'WHITE_ROOK',
    ])
  })

  it.each(ALL_PIECES)('%s is a well-formed SVG with its own viewBox', (_name, svg) => {
    // Scenario: The renderer does not assume a coordinate space, so each piece declares one
    // Given: the piece's SVG source
    // When: it is parsed as SVG
    // Then: it parses without error and its root <svg> has a viewBox
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
    expect(doc.getElementsByTagName('parsererror')).toHaveLength(0)
    expect(doc.documentElement.getAttribute('viewBox')).toBeTruthy()
  })

  it.each(ALL_PIECES)('%s is recolorable via --piece-fill', (_name, svg) => {
    // Scenario: Piece colors come from CSS custom properties rather than string rewriting
    expect(svg).toContain('var(--piece-fill')
  })
})

describe('piece colors on the rendered board', () => {
  function pieceSvgs(whitePieceColor: string, blackPieceColor: string) {
    const fen = '4k3/8/8/8/8/8/8/4K3'
    const g = SVGChessboard.fromFEN(fen, { drawCoordinates: false, whitePieceColor, blackPieceColor }).draw()
    return Array.from(g.querySelectorAll<SVGElement>('[data-group="pieces"] > svg'))
  }

  it('sets --piece-fill to the configured colour of each side', () => {
    // Scenario: Custom piece colours from settings reach the rendered pieces
    // Given: a board with one white and one black king and custom piece colours
    // When: the board is drawn
    // Then: one piece carries the white colour as --piece-fill and the other the black colour
    const fills = pieceSvgs('#aabbcc', '#112233').map((s) => s.style.getPropertyValue('--piece-fill'))
    expect(fills.sort()).toEqual(['#112233', '#aabbcc'])
  })

  it("uses the opposite side's colour as --piece-detail", () => {
    // Scenario: Contrasting details (outlines, eyes) use the other side's colour
    // Given: a board with one white and one black king and custom piece colours
    // When: the board is drawn
    // Then: each piece's --piece-detail is the colour of the other side
    for (const svg of pieceSvgs('#aabbcc', '#112233')) {
      const fill = svg.style.getPropertyValue('--piece-fill')
      const detail = svg.style.getPropertyValue('--piece-detail')
      expect(detail).toBe(fill === '#aabbcc' ? '#112233' : '#aabbcc')
    }
  })
})
