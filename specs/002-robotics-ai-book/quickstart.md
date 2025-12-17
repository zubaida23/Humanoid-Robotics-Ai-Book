# Quickstart Guide: Robotics AI Book

## Getting Started

This guide will help you set up and start using the Robotics AI Book platform.

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git for version control

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd robotics-ai-book
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Start the development server:
```bash
npm start
# or
yarn start
```

4. Open your browser to `http://localhost:3000` to view the book.

### Adding New Content

1. Create a new markdown file in the `docs/` directory
2. Add it to the sidebar in `sidebars.js`
3. Use the following frontmatter in your markdown file:

```markdown
---
title: Chapter Title
sidebar_position: 1
description: Brief description of the chapter content
---
```

### Interactive Code Examples

To add interactive code examples, use the following format in your markdown:

```markdown
import CodeBlock from '@theme/CodeBlock';
import BrowserOnly from '@docusaurus/BrowserOnly';

<BrowserOnly>
  {() => {
    const Component = require('@site/src/components/InteractiveCode').default;
    return <Component
      initialCode={`# Your code here`}
      language="python"
      dependencies={[]}
    />;
  }}
</BrowserOnly>
```

### Building for Production

To build the site for production:

```bash
npm run build
# or
yarn build
```

The static files will be generated in the `build/` directory.

### Deployment

The site can be deployed to GitHub Pages, Netlify, or any static hosting service. For GitHub Pages, run:

```bash
GIT_USER=<your-github-username> USE_SSH=true npm run deploy
```