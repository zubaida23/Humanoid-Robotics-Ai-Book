// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    {
      type: 'doc',
      id: 'intro',
    },
    {
      type: 'category',
      label: 'Robotics Fundamentals',
      items: [
        'robotics/overview',
        'robotics/kinematics',
      ],
    },
    {
      type: 'category',
      label: 'AI and Machine Learning',
      items: [
        'ai/ml-basics',
        'ai/computer-vision',
      ],
    },
    {
      type: 'category',
      label: 'Interactive Examples',
      items: [
        'interactive/code-examples/forward-kinematics',
        'interactive/code-examples/neural-network',
      ],
    },
  ],
};

module.exports = sidebars;