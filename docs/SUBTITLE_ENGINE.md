# Subtitle Engine Architecture

## Overview

The Subtitle Engine (`modules/subtitles/`) provides a complete solution for parsing, processing, and managing subtitles in video projects. It supports multiple formats (SRT, VTT, JSON) with automatic detection and offers word-level timing for advanced animations.

## Module Structure

```
modules/subtitles/
├── types.ts                    # Core data structures
├── srtParser.ts                # SRT (SubRip) format parser
├── vttParser.ts                # VTT (WebVTT) format parser
├── jsonTimelineParser.ts       # Custom JSON timeline parser
├── timelineToWords.ts          # Word-level timing extraction
├── subtitleService.ts          # Unified API facade
└── index.ts                    # Public API re-exports
```

## Core Types

### SubtitleCue
Represents a single subtitle entry with timing and content:

```typescript
interface SubtitleCue {
  id: string;                    // Unique identifier
  startMs: number;               // Start time in milliseconds
  endMs: number;                 // End time in milliseconds
  text: string;                  // Raw subtitle text (may contain markup)
  plainText?: string;            // Stripped text (populated by parser)
  words?: SubtitleWord[];        // Word-level timing (optional)
  style?: Record<string, unknown>; // Format-specific styling hints
}
```

### SubtitleWord
Word-level timing information for animations:

```typescript
interface SubtitleWord {
  word: string;                  // The word text
  startOffset: number;           // Start offset within cue (0-1 range)
  endOffset: number;             // End offset within cue (0-1 range)
  index: number;                 // Word index in cue (0-based)
}
```

### SubtitleTimeline
Complete subtitle collection:

```typescript
interface SubtitleTimeline {
  name: string;                  // Display name or filename
  language?: string;             // ISO 639-1 language code
  cues: SubtitleCue[];           // All cues in order
  durationMs: number;            // Total duration
  meta?: {
    source?: string;
    format?: 'srt' | 'vtt' | 'json';
    importedAt?: string;
  };
}
```

## Format Support

### SRT (SubRip)
Most common subtitle format for video files.

**Format:**
```
1
00:00:01,000 --> 00:00:05,000
First subtitle text here

2
00:00:06,000 --> 00:00:10,000
Second subtitle text here
```

**Features:**
- Sequential numbering
- Timecodes with comma decimal separator
- Supports basic HTML tags (`<b>`, `<i>`, `<u>`, `<font>`)
- Auto-strips markup

**Usage:**
```typescript
import { parseSRT } from '@/modules/subtitles';

const timeline = parseSRT(srtContent);
```

### VTT (WebVTT)
Standard subtitle format for HTML5 video.

**Format:**
```
WEBVTT

00:00:01.000 --> 00:00:05.000
First subtitle text here

00:00:06.000 --> 00:00:10.000
Second subtitle text here
```

**Features:**
- WEBVTT header (required)
- Timecodes with period decimal separator
- Optional cue IDs
- Supports VTT tags (`<v>` voice, `<c>` class, etc.)
- Flexible timing format (HH:MM:SS.mmm or MM:SS.mmm)

**Usage:**
```typescript
import { parseVTT } from '@/modules/subtitles';

const timeline = parseVTT(vttContent);
```

### JSON Timeline
Custom format for programmatic subtitle creation.

**Format:**
```json
{
  "name": "Scene Subtitles",
  "language": "en",
  "cues": [
    {
      "id": "cue-1",
      "startMs": 1000,
      "endMs": 5000,
      "text": "First subtitle"
    },
    {
      "id": "cue-2",
      "startMs": 6000,
      "endMs": 10000,
      "text": "Second subtitle"
    }
  ]
}
```

**Features:**
- Full validation
- Extensible with custom fields
- Can include pre-computed word timing
- Supports styling hints

**Usage:**
```typescript
import { parseJSONTimeline } from '@/modules/subtitles';

const timeline = parseJSONTimeline(jsonString);
```

## Unified API

The `subtitleService` module provides a unified interface supporting all formats with auto-detection.

### parseSubtitles()
Main parsing function with format detection:

```typescript
import { parseSubtitles } from '@/modules/subtitles';

// Auto-detect format
const timeline1 = parseSubtitles(srtContent);

// Explicit format
const timeline2 = parseSubtitles(vttContent, 'vtt');

// With custom name
const timeline3 = parseSubtitles(jsonContent, 'json', 'Scene 1 Subs');
```

**Format Detection:**
1. If format is 'auto' (default):
   - Check file extension (if available)
   - Analyze content magic bytes
   - Pattern matching (SRT: `^\d+\n\d{2}:`, VTT: `^WEBVTT`)
2. Falls back to SRT if ambiguous

### parseSubtitlesFile()
Load from browser File object:

```typescript
const file = event.target.files[0];
const timeline = await parseSubtitlesFile(file);
```

### parseSubtitlesURL()
Fetch from remote URL:

```typescript
const timeline = await parseSubtitlesURL(
  'https://example.com/video.srt',
  'srt' // optional format override
);
```

## Word-Level Timing

Extract word-level timing for animations like karaoke or kinetic typography.

### timelineToWords()
Automatically populate word timing for all cues:

```typescript
import { timelineToWords } from '@/modules/subtitles';

const timeline = parseSubtitles(srtContent);
const enriched = timelineToWords(timeline);

// Now each cue has words[] with timing
enriched.cues.forEach(cue => {
  cue.words?.forEach(word => {
    console.log(`${word.word}: ${word.startOffset} - ${word.endOffset}`);
    // Output: "Hello: 0 - 0.333"
    //         "world: 0.333 - 1"
  });
});
```

**Word Timing Distribution:**
- Words distributed proportionally across cue duration
- `startOffset` and `endOffset` are 0-1 range fractions
- Can be scaled to frame counts or pixel coordinates

### wordsToSegments()
Group words into higher-level segments:

```typescript
import { wordsToSegments } from '@/modules/subtitles';

const cue = enriched.cues[0];
if (cue.words) {
  const segments = wordsToSegments(cue.words, 2); // 2 words per segment
  // Phrases: "Hello world", "third fourth", etc.
}
```

## Error Handling

All parsers use `SubtitleParseError` with context:

```typescript
import { parseSubtitles, SubtitleParseError } from '@/modules/subtitles';

try {
  const timeline = parseSubtitles(unknownContent, 'srt');
} catch (err) {
  if (err instanceof SubtitleParseError) {
    console.error(`Parse error at line ${err.line}: ${err.message}`);
    console.error(`Context: ${err.context}`);
  }
}
```

## Integration Examples

### In Scene Compiler
Inject subtitles when compiling scenes:

```typescript
import { parseSubtitles, timelineToWords } from '@/modules/subtitles';
import { compileSceneJSON } from '@/modules/templates/sceneCompiler';

const subs = parseSubtitles(userContent);
const scene = {
  subtitles: {
    timeline: subs,
    template: 'kinetic-typography'
  }
  // ... other scene config
};

const compiled = compileSceneJSON(scene);
```

### In React Components
Upload and preview subtitles:

```typescript
export function SubtitleUploader() {
  const [timeline, setTimeline] = useState<SubtitleTimeline | null>(null);

  const handleFileSelect = async (file: File) => {
    try {
      const result = await parseSubtitlesFile(file);
      setTimeline(result);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  return (
    <div>
      <input
        type="file"
        accept=".srt,.vtt,.json"
        onChange={(e) => handleFileSelect(e.target.files[0])}
      />
      {timeline && (
        <div>
          <h3>{timeline.name}</h3>
          <p>{timeline.cues.length} subtitles</p>
          <p>Duration: {timeline.durationMs}ms</p>
        </div>
      )}
    </div>
  );
}
```

### Auto-Generate from AI
Create subtitles from generated scene:

```typescript
import { parseSubtitles } from '@/modules/subtitles';
import { aiService } from '@/modules/ai/aiService';

const response = await aiService.generate({
  provider: 'groq',
  model: 'mixtral-8x7b',
  prompt: 'Generate SRT subtitles for a cooking video'
});

// If API returns SRT content
if (response.format === 'srt') {
  const timeline = parseSubtitles(response.content, 'srt');
}
```

## Performance Considerations

- **Parsing**: O(n) where n = file size. Typical SRT <100ms
- **Word Extraction**: O(m) where m = total word count. ~1-5ms for 1000 words
- **Memory**: Minimal. Timeline stored in memory, suitable for typical videos
- **Streaming**: Large files not pre-processed; consider chunking if needed

## Testing

Test subtitle parsing with various formats:

```typescript
import { parseSubtitles } from '@/modules/subtitles';

// Test SRT
const srt = `1
00:00:01,000 --> 00:00:03,000
First line

2
00:00:04,000 --> 00:00:06,000
Second line`;

const timeline = parseSubtitles(srt, 'srt');
console.assert(timeline.cues.length === 2);
console.assert(timeline.cues[0].text === 'First line');

// Test VTT
const vtt = `WEBVTT

00:00:01.000 --> 00:00:03.000
First line

00:00:04.000 --> 00:00:06.000
Second line`;

const timeline2 = parseSubtitles(vtt, 'vtt');
console.assert(timeline2.cues.length === 2);
```

## Future Enhancements

1. **ASS/SSA Format** - Advanced SubStation Alpha format with styling
2. **DFXP** - TTML subtitle format
3. **Custom Timing Algorithms** - Intelligent word distribution based on syllables
4. **Styling Rich Text** - Full markup support with Motion Canvas integration
5. **Translation Sync** - Multi-language subtitle synchronization
6. **Cue Metadata** - Speaker identification, emotion markers, actions
7. **Streaming Parsing** - Process large files in chunks
8. **Performance Optimization** - Lazy loading for very long subtitles

## Debugging

Enable detailed logging:

```typescript
// Already using scopedLogger('subtitle-service') internally
// Check browser console or server logs for 'subtitle-' prefixed messages
```

Parse error messages include:
- Line number (where applicable)
- Context snippet
- Expected vs actual format
- Suggestions for remediation
