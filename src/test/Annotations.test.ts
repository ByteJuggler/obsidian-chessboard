import { describe, it, expect } from 'vitest'
import {
  parseCodeBlock,
  parseAnnotationLine,
} from '../Annotations'

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'

describe('parseAnnotationLine', () => {
  it('parses an arrow token with a color modifier', () => {
    // Scenario: A red arrow annotation is parsed directly from a space-separated token string
    // Given: the token string "Ae2-e4/r"
    // When: parseAnnotationLine is called
    // Then: one ArrowAnnotation with start='e2', end='e4', color=red is returned
    const result = parseAnnotationLine('Ae2-e4/r')
    expect(result).toHaveLength(1)
    const ann = result[0]
    expect(ann.type).toBe('arrow')
    if (ann.type === 'arrow') {
      expect(ann.start).toBe('e2')
      expect(ann.end).toBe('e4')
      expect(ann.color).toBe('red')
    }
  })

  it('parses a highlight token with a color modifier', () => {
    // Scenario: A green highlight annotation is parsed directly from a token string
    // Given: the token string "Hc7/g"
    // When: parseAnnotationLine is called
    // Then: one Highlight with square='c7' and color=green is returned
    const result = parseAnnotationLine('Hc7/g')
    expect(result).toHaveLength(1)
    const ann = result[0]
    expect(ann.type).toBe('highlight')
    if (ann.type === 'highlight') {
      expect(ann.square).toBe('c7')
      expect(ann.color).toBe('green')
    }
  })

  it('parses an icon token', () => {
    // Scenario: A move-quality icon token is parsed directly from a token string
    // Given: the token string "!c5"
    // When: parseAnnotationLine is called
    // Then: one IconAnnotation with square='c5' and icon='excellent' is returned
    const result = parseAnnotationLine('!c5')
    expect(result).toHaveLength(1)
    const ann = result[0]
    expect(ann.type).toBe('icon')
    if (ann.type === 'icon') {
      expect(ann.square).toBe('c5')
      expect(ann.icon).toBe('excellent')
    }
  })

  it('parses all tokens from the acceptance-test annotation string', () => {
    // Scenario: The full annotation string from the feature acceptance test is parsed correctly
    // Given: the token string "Ac7-c5/r Hc7/g Hc5/g !c5 Ag7-g6"
    // When: parseAnnotationLine is called
    // Then: five annotations are returned in order: red arrow, two green highlights, icon, default arrow
    const result = parseAnnotationLine('Ac7-c5/r Hc7/g Hc5/g !c5 Ag7-g6')
    expect(result).toHaveLength(5)
    expect(result[0]).toMatchObject({ type: 'arrow', start: 'c7', end: 'c5', color: 'red' })
    expect(result[1]).toMatchObject({ type: 'highlight', square: 'c7', color: 'green' })
    expect(result[2]).toMatchObject({ type: 'highlight', square: 'c5', color: 'green' })
    expect(result[3]).toMatchObject({ type: 'icon', square: 'c5', icon: 'excellent' })
    expect(result[4]).toMatchObject({ type: 'arrow', start: 'g7', end: 'g6', color: 'yellow' })
  })
})

describe('parseCodeBlock', () => {
  it('parses bare FEN with no annotations', () => {
    // Scenario: A code block containing only a FEN string produces default parsed output
    // Given: a code block with a FEN string and no annotation lines
    // When: parseCodeBlock is called
    // Then: fen is set, annotations is empty, orientation defaults to 'white', strict defaults to true
    const result = parseCodeBlock(STARTING_FEN)
    expect(result.fen).toBe(STARTING_FEN)
    expect(result.annotations).toHaveLength(0)
    expect(result.orientation).toBe('white')
    expect(result.strict).toBe(true)
  })

  it('parses fen: prefix', () => {
    // Scenario: FEN lines may carry a "fen: " prefix for authoring readability
    // Given: a code block whose FEN line starts with "fen: "
    // When: parseCodeBlock is called
    // Then: the prefix is stripped and the raw FEN string is returned
    const result = parseCodeBlock(`fen: ${STARTING_FEN}`)
    expect(result.fen).toBe(STARTING_FEN)
  })

  it('parses orientation: black', () => {
    // Scenario: Authors can flip the board to show from Black's perspective
    // Given: a code block with "orientation: black"
    // When: parseCodeBlock is called
    // Then: orientation is 'black'
    const result = parseCodeBlock(`${STARTING_FEN}\norientation: black`)
    expect(result.orientation).toBe('black')
  })

  it('parses strict: false', () => {
    // Scenario: Non-standard or illegal positions require strict validation to be disabled
    // Given: a code block with "strict: false"
    // When: parseCodeBlock is called
    // Then: the strict flag is false
    const result = parseCodeBlock(`${STARTING_FEN}\nstrict: false`)
    expect(result.strict).toBe(false)
  })

  describe('arrow annotations', () => {
    it('parses arrow with default color', () => {
      // Scenario: An arrow token with no color modifier uses the default arrow color
      // Given: annotation token "Ae2-e4" with no color suffix
      // When: parseCodeBlock is called
      // Then: one arrow annotation is produced with correct squares and the default arrow color
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ae2-e4`)
      expect(result.annotations).toHaveLength(1)
      const ann = result.annotations[0]
      expect(ann.type).toBe('arrow')
      if (ann.type === 'arrow') {
        expect(ann.start).toBe('e2')
        expect(ann.end).toBe('e4')
        expect(ann.color).toBe('yellow')
      }
    })

    it('parses arrow /r color', () => {
      // Scenario: The /r suffix overrides the arrow color to red
      // Given: annotation token "Ae2-e4/r"
      // When: parseCodeBlock is called
      // Then: the arrow annotation color is red
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ae2-e4/r`)
      const ann = result.annotations[0]
      if (ann.type === 'arrow') expect(ann.color).toBe('red')
    })

    it('parses arrow /g color', () => {
      // Scenario: The /g suffix overrides the arrow color to green
      // Given: annotation token "Ae2-e4/g"
      // When: parseCodeBlock is called
      // Then: the arrow annotation color is green
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ae2-e4/g`)
      const ann = result.annotations[0]
      if (ann.type === 'arrow') expect(ann.color).toBe('green')
    })

    it('parses arrow /b color', () => {
      // Scenario: The /b suffix overrides the arrow color to blue
      // Given: annotation token "Ae2-e4/b"
      // When: parseCodeBlock is called
      // Then: the arrow annotation color is blue
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ae2-e4/b`)
      const ann = result.annotations[0]
      if (ann.type === 'arrow') expect(ann.color).toBe('blue')
    })
  })

  describe('highlight annotations', () => {
    it('parses highlight with default color', () => {
      // Scenario: A highlight token with no color modifier uses the default highlight color
      // Given: annotation token "He4" with no color suffix
      // When: parseCodeBlock is called
      // Then: one highlight annotation is produced on e4 with the default highlight color
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: He4`)
      expect(result.annotations).toHaveLength(1)
      const ann = result.annotations[0]
      expect(ann.type).toBe('highlight')
      if (ann.type === 'highlight') {
        expect(ann.square).toBe('e4')
        expect(ann.color).toBe('red')
      }
    })

    it('parses highlight /y color', () => {
      // Scenario: The /y suffix overrides the highlight color to yellow
      // Given: annotation token "He4/y"
      // When: parseCodeBlock is called
      // Then: the highlight annotation color is yellow
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: He4/y`)
      const ann = result.annotations[0]
      if (ann.type === 'highlight') expect(ann.color).toBe('yellow')
    })

    it('parses highlight /g color', () => {
      // Scenario: The /g suffix overrides the highlight color to green
      // Given: annotation token "He4/g"
      // When: parseCodeBlock is called
      // Then: the highlight annotation color is green
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: He4/g`)
      const ann = result.annotations[0]
      if (ann.type === 'highlight') expect(ann.color).toBe('green')
    })

    it('parses highlight /b color', () => {
      // Scenario: The /b suffix overrides the highlight color to blue
      // Given: annotation token "He4/b"
      // When: parseCodeBlock is called
      // Then: the highlight annotation color is blue
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: He4/b`)
      const ann = result.annotations[0]
      if (ann.type === 'highlight') expect(ann.color).toBe('blue')
    })
  })

  describe('icon annotations', () => {
    const cases: [string, string, string][] = [
      ['!!e4', 'e4', 'brilliant'],
      ['!?e4', 'e4', 'good'],
      ['!e4', 'e4', 'excellent'],
      ['??e4', 'e4', 'blunder'],
      ['?e4', 'e4', 'mistake'],
      ['Fe4', 'e4', 'forced'],
      ['#We4', 'e4', 'checkmate_white'],
      ['#Be4', 'e4', 'checkmate_black'],
    ]

    for (const [token, square, icon] of cases) {
      it(`parses ${token}`, () => {
        // Scenario: Move-quality token "${token}" maps to the "${icon}" icon on square ${square}
        // Given: annotation token "${token}"
        // When: parseCodeBlock is called
        // Then: one icon annotation is produced with type "${icon}" on square "${square}"
        const result = parseCodeBlock(`${STARTING_FEN}\nannotations: ${token}`)
        expect(result.annotations).toHaveLength(1)
        const ann = result.annotations[0]
        expect(ann.type).toBe('icon')
        if (ann.type === 'icon') {
          expect(ann.square).toBe(square)
          expect(ann.icon).toBe(icon)
        }
      })
    }
  })

  describe('shape annotations', () => {
    it('parses C (circle)', () => {
      // Scenario: The C prefix produces a circle shape annotation
      // Given: annotation token "Ce4"
      // When: parseCodeBlock is called
      // Then: a shape annotation of type 'circle' on square e4 is produced
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ce4`)
      const ann = result.annotations[0]
      expect(ann.type).toBe('shape')
      if (ann.type === 'shape') {
        expect(ann.shape).toBe('circle')
        expect(ann.square).toBe('e4')
      }
    })

    it('parses S (square)', () => {
      // Scenario: The S prefix produces a square shape annotation
      // Given: annotation token "Se4"
      // When: parseCodeBlock is called
      // Then: a shape annotation of type 'square' is produced
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Se4`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.shape).toBe('square')
    })

    it('parses Q (squircle)', () => {
      // Scenario: The Q prefix produces a squircle shape annotation
      // Given: annotation token "Qe4"
      // When: parseCodeBlock is called
      // Then: a shape annotation of type 'squircle' is produced
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Qe4`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.shape).toBe('squircle')
    })

    it('parses shape with /r color', () => {
      // Scenario: The /r suffix overrides the shape color to red
      // Given: annotation token "Ce4/r"
      // When: parseCodeBlock is called
      // Then: the shape annotation color is red
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ce4/r`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.color).toBe('red')
    })

    it('parses shape with default color', () => {
      // Scenario: A shape token with no color modifier uses the default shape color
      // Given: annotation token "Ce4" with no color suffix
      // When: parseCodeBlock is called
      // Then: the shape annotation uses the default shape color
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ce4`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.color).toBe('yellow')
    })

    it('parses shape with /g color', () => {
      // Scenario: The /g suffix overrides the shape color to green
      // Given: annotation token "Ce4/g"
      // When: parseCodeBlock is called
      // Then: the shape annotation color is green
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ce4/g`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.color).toBe('green')
    })

    it('parses shape with /b color', () => {
      // Scenario: The /b suffix overrides the shape color to blue
      // Given: annotation token "Ce4/b"
      // When: parseCodeBlock is called
      // Then: the shape annotation color is blue
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ce4/b`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.color).toBe('blue')
    })

    it('parses shape with /y color', () => {
      // Scenario: The /y suffix overrides the shape color to yellow
      // Given: annotation token "Ce4/y"
      // When: parseCodeBlock is called
      // Then: the shape annotation color is yellow
      const result = parseCodeBlock(`${STARTING_FEN}\nannotations: Ce4/y`)
      const ann = result.annotations[0]
      if (ann.type === 'shape') expect(ann.color).toBe('yellow')
    })
  })

  it('parses multiple annotations across multiple lines', () => {
    // Scenario: Multiple annotation lines accumulate into a single annotations array
    // Given: a code block with two separate "annotations:" lines containing three tokens
    // When: parseCodeBlock is called
    // Then: all three annotations are present in the result
    const input = `${STARTING_FEN}\nannotations: He4 Hd4\nannotations: Ae2-e4`
    const result = parseCodeBlock(input)
    expect(result.annotations).toHaveLength(3)
  })

  it('skips blank lines in the block body', () => {
    // Scenario: Empty lines between options in a code block are silently ignored
    // Given: a code block with a blank line between the FEN and an annotation line
    // When: parseCodeBlock is called
    // Then: the annotation is still parsed and the result is valid
    const input = `${STARTING_FEN}\n\nannotations: He4`
    const result = parseCodeBlock(input)
    expect(result.annotations).toHaveLength(1)
    expect(result.fen).toBe(STARTING_FEN)
  })

  it('throws on an invalid orientation value', () => {
    // Scenario: An unrecognised orientation value is a hard error, not silently ignored
    // Given: a code block with "orientation: sideways"
    // When: parseCodeBlock is called
    // Then: an Error is thrown
    expect(() => parseCodeBlock(`${STARTING_FEN}\norientation: sideways`)).toThrow()
  })
})
