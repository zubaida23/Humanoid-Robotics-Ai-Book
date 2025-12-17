# Diagram and Illustration Standards

This document establishes standards for diagrams and illustrations used throughout the Physical AI & Humanoid Robotics book to ensure consistency, accessibility, and technical accuracy.

## Diagram Categories

### Architecture Diagrams
- System architecture showing component relationships
- ROS 2 communication graphs
- Data flow diagrams
- Hardware-software integration diagrams

### Process Flow Diagrams
- Algorithm workflows
- Decision trees
- State machines
- Execution sequences

### Physical Layouts
- Robot kinematic structures
- Sensor placement diagrams
- Workspace configurations
- Environment layouts

### Conceptual Illustrations
- Abstract concepts visualization
- Mathematical relationships
- Theoretical frameworks
- Comparison diagrams

## Technical Standards

### File Formats
- **Vector formats preferred**: SVG, PDF for scalability
- **Raster formats**: PNG (300 DPI minimum) for photographs
- **Complex diagrams**: Mermaid.js for code-generated diagrams
- **Photographs**: High-resolution PNG or JPEG with proper compression

### Color Standards
- **Primary palette**:
  - Dark blue: #1a365d (technical elements)
  - Orange: #dd6b20 (highlighted components)
  - Green: #38a169 (positive states)
  - Red: #e53e3e (errors, warnings)
  - Gray: #718096 (background elements)

- **Accessibility compliance**: All color combinations must meet WCAG 2.1 AA contrast standards
- **Colorblind-friendly**: Avoid red-green combinations; use patterns when color isn't sufficient

### Typography
- **Main text**: Sans-serif, minimum 14pt for diagrams
- **Labels**: Consistent font family throughout (preferably matching Docusaurus theme)
- **Hierarchy**: Use font size and weight to establish information hierarchy
- **Readability**: Ensure text remains readable when scaled to 200%

## Accessibility Requirements

### Alt Text Standards
Every diagram must include comprehensive alt text following this structure:
```
Alt: "[Diagram type]: [Brief description of main concept]. [Detailed description of elements and relationships]. [Key takeaway or purpose]."
```

### Example Alt Text
```
Alt: "ROS 2 Architecture Diagram: Shows the relationship between nodes, topics, and services. The diagram includes Publisher nodes sending messages to Topics, which are subscribed to by Subscriber nodes. Service servers and clients are shown separately. This illustrates the publish-subscribe communication pattern in ROS 2."
```

### Alternative Representations
- Complex diagrams should include tabular data representation
- Process flows should have step-by-step text descriptions
- Mathematical diagrams should include formula representations
- Statistical information should include data tables

## Creation Standards

### Tool Recommendations
- **Vector graphics**: Draw.io, Inkscape, or Adobe Illustrator
- **Technical diagrams**: Mermaid.js, PlantUML, or Graphviz
- **3D illustrations**: Blender (for open-source), with rendered outputs
- **Photographs**: High-resolution camera with proper lighting

### Template Usage
All diagrams should use consistent templates:
- Standard margins (20px minimum)
- Consistent border styles
- Uniform element shapes for similar components
- Standard connector styles for relationships

## Diagram-Specific Guidelines

### ROS 2 Communication Graphs
- Nodes: Circular or rounded rectangle shapes
- Topics: Rectangular boxes with arrows showing direction
- Services: Diamond shapes
- Actions: Hexagonal shapes
- Connections: Arrows indicating data flow direction
- Labels: Clear indication of message types and data structures

### Robot Kinematics
- Use consistent joint notation (R for revolute, P for prismatic)
- Include coordinate frame indicators (X, Y, Z axes)
- Show DH parameter conventions when applicable
- Include workspace boundaries where relevant

### Sensor Configurations
- Use standardized sensor symbols
- Indicate field of view, range, and resolution
- Show mounting positions and orientations
- Include coordinate system relationships

### AI/ML Pipelines
- Use rectangular boxes for processing stages
- Arrows to show data flow
- Indicate input/output data types
- Show feedback loops when applicable

## Quality Assurance

### Technical Accuracy
- All diagrams must accurately represent the concepts described
- Verify mathematical relationships and proportions
- Confirm hardware specifications match actual components
- Validate algorithm representations for correctness

### Consistency Checks
- Same components should look identical across diagrams
- Consistent color coding for similar elements
- Uniform labeling conventions
- Matching visual hierarchy

### Review Process
1. Technical expert validation of content accuracy
2. Accessibility review for alt text and alternative formats
3. Visual design review for consistency and clarity
4. Cross-reference with written content for alignment

## Integration with Docusaurus

### Image Optimization
- Compress images without losing quality
- Use appropriate dimensions for web display
- Implement lazy loading for large diagrams
- Provide download links for high-resolution versions

### Responsive Design
- Diagrams should scale appropriately on mobile devices
- Maintain readability at different zoom levels
- Consider landscape/portrait orientation differences
- Provide alternative layouts when needed

### Interactive Elements
- Use Docusaurus features for expandable diagrams
- Include hover effects for complex diagrams to show details
- Implement zoom functionality for detailed diagrams
- Add clickable areas for navigation in complex systems

## Common Diagram Elements

### Standard Components (ROS 2)
- Node: Circle with component name
- Topic: Rectangle with topic name
- Service: Diamond with service name
- Message: Arrow with message type annotation
- Parameter: Gear icon with parameter name

### Standard Components (Robotics)
- Joint: Circle with joint type annotation
- Link: Line or 3D shape connecting joints
- Coordinate frame: X (red), Y (green), Z (blue) axes
- Sensor: Specific symbols for camera, LiDAR, IMU, etc.
- Actuator: Motor symbols with direction indicators

### Standard Annotations
- Data types: Italicized, smaller font
- Performance metrics: Bold, with units
- States: Different colors or patterns
- Timing: Arrows with time annotations

## Maintenance Standards

### Version Control
- Track diagram source files in version control
- Maintain edit history for significant changes
- Keep backup versions when making major updates
- Document significant changes in alt text or descriptions

### Update Schedule
- Review diagrams annually for technical accuracy
- Update when underlying technologies change
- Refresh images when new hardware versions are released
- Validate all diagrams when updating technical content