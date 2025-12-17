# Data Model: Robotics AI Book

## Book Chapter
- **name**: string - The title of the chapter
- **slug**: string - URL-friendly identifier for the chapter
- **content**: markdown string - The main content of the chapter
- **order**: integer - The position in the book sequence
- **category**: string - The topic category (e.g., "robotics", "ai", "kinematics")
- **prerequisites**: array of strings - Other chapters that should be read first
- **learningObjectives**: array of strings - What the user should learn from this chapter
- **codeExamples**: array of CodeExample objects - Interactive code examples in the chapter
- **media**: array of Media objects - Images, videos, or interactive diagrams

## User Profile
- **userId**: string - Unique identifier for the user
- **name**: string - The user's name
- **email**: string - Contact information
- **progress**: object - Tracking completion status of chapters
- **bookmarks**: array of strings - Chapter slugs bookmarked by the user
- **notes**: array of Note objects - Personal notes taken while reading
- **learningPath**: string - The current learning path or track
- **preferences**: object - Display and interaction preferences

## Code Example
- **id**: string - Unique identifier for the example
- **title**: string - Brief description of the example
- **language**: string - Programming language (e.g., "python", "cpp")
- **code**: string - The actual code content
- **description**: string - Explanation of what the code does
- **expectedOutput**: string - What the code should produce
- **dependencies**: array of strings - Libraries or packages required
- **sandboxUrl**: string - URL for the embedded code editor (if applicable)

## Note
- **noteId**: string - Unique identifier for the note
- **chapterSlug**: string - The chapter this note is associated with
- **content**: string - The text of the note
- **position**: integer - Where in the chapter this note was taken
- **timestamp**: datetime - When the note was created
- **tags**: array of strings - User-applied tags for organization

## Media
- **mediaId**: string - Unique identifier
- **type**: string - "image", "video", "interactive", "diagram"
- **url**: string - Path to the media file
- **altText**: string - Description for accessibility
- **caption**: string - Optional descriptive text
- **embedConfig**: object - Configuration for interactive elements

## AI Assistant Session
- **sessionId**: string - Unique identifier for the session
- **userId**: string - The user who started this session
- **messages**: array of Message objects - Conversation history
- **context**: object - Current context of the conversation
- **timestamp**: datetime - When the session was created
- **status**: string - "active", "ended"

## Message
- **messageId**: string - Unique identifier for the message
- **sessionId**: string - The session this message belongs to
- **sender**: string - "user" or "ai"
- **content**: string - The message text
- **timestamp**: datetime - When the message was sent
- **relevantChapters**: array of strings - Chapters referenced in the message