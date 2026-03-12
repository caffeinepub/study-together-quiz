# Study Together Quiz

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Quiz game with boy and girl cartoon characters studying together
- Subject selection screen: Math, GK, Science
- Quiz screen with multiple choice questions (4 options each)
- Per-question countdown timer (15 seconds)
- Score tracking (points for correct answers)
- Result screen at end showing final score
- Questions in English

### Modify
- N/A

### Remove
- N/A

## Implementation Plan

### Backend
- Store quiz questions for each subject (Math, GK, Science) with 4 options and correct answer
- API to fetch questions by subject
- Score submission and retrieval

### Frontend
- Welcome/home screen with two cartoon characters (boy and girl) and subject selection buttons
- Quiz screen: question text, 4 answer buttons, timer countdown bar, score display
- Timer resets per question (15 seconds), auto-advances on timeout
- Highlight correct/wrong answer after selection
- Result screen: final score, total questions, replay button
