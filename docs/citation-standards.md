# Citation and Reference Standards

This document establishes the citation and reference standards for the Physical AI & Humanoid Robotics book to ensure technical accuracy and reproducibility.

## Citation Format

### General Format
All citations should follow the format:
```
[Author/Source], [Year], "[Title]", [Publication/Source], [URL if available], [Accessed: YYYY-MM-DD]
```

### Examples

#### Academic Papers
```
Quigley, M., et al., 2009, "ROS: an open-source Robot Operating System", ICRA Workshop on Open Source Software, https://www.cs.mcgill.ca/~jpineau/courses/comp557w14/readings/ros-icra2009.pdf, Accessed: 2025-12-17
```

#### Technical Documentation
```
Open Robotics, 2022, "ROS 2 Documentation", ROS 2 Humble Hawksbill, https://docs.ros.org/en/humble/, Accessed: 2025-12-17
```

#### Books
```
Siciliano, B. and Khatib, O., 2016, "Springer Handbook of Robotics", Springer International Publishing, 2nd Edition, ISBN: 978-3-319-32550-7
```

#### Software Packages
```
NVIDIA, 2023, "Isaac ROS Perception Packages", Isaac ROS 3.1.0, https://github.com/NVIDIA-ISAAC-ROS, Accessed: 2025-12-17
```

## Reference Categories

### Primary Sources
- Official ROS 2 documentation
- NVIDIA Isaac documentation
- Gazebo simulation documentation
- Peer-reviewed academic papers
- Official standards (ISO, IEEE, etc.)

### Secondary Sources
- Technical blog posts from verified authors
- Conference presentations
- Technical whitepapers from reputable organizations
- Educational materials from recognized institutions

### Tertiary Sources
- Wikipedia (for general concepts only, with primary source verification)
- General technical tutorials
- Community documentation

## Quality Standards

### Authority Verification
- Prioritize sources from recognized institutions (universities, research labs, established companies)
- Verify author credentials and affiliations
- Check for peer review status when applicable

### Currency Requirements
- Technical content should be from the last 5 years when possible
- For foundational concepts, older seminal works are acceptable
- Always indicate when citing older technologies or approaches

### Accuracy Validation
- Cross-reference critical technical claims with multiple sources
- Verify code examples and commands against official documentation
- Flag any discrepancies between sources for review

## Technical Content Standards

### Code References
- Always cite the specific version of software/packages used
- Include links to exact documentation pages or GitHub commits when possible
- Verify code examples work with the specified versions

### Hardware Specifications
- Cite official manufacturer documentation
- Include model numbers and firmware versions
- Note any known limitations or errata

### Performance Benchmarks
- Clearly state testing conditions and methodologies
- Include hardware specifications used for testing
- Provide statistical information when applicable (mean, std deviation, etc.)

## Diagram and Illustration Standards

### Source Attribution
- All diagrams should have clear source attribution
- For original diagrams, indicate "Author created" with date
- For modified diagrams, indicate original source and modifications made

### Accessibility Requirements
- All diagrams must include descriptive alt text
- Color choices should be accessible to colorblind users
- Complex diagrams should include detailed descriptions

## Version Control

### Software Versions
- Always specify exact software versions for reproducibility
- Include ROS distribution names (e.g., Humble Hawksbill)
- Note when content is version-specific vs general

### Document Revisions
- Include last updated dates for all technical documents
- Track changes to technical specifications
- Maintain version history for important reference materials

## Validation Procedures

### Technical Accuracy Review
1. Verify all code examples against official documentation
2. Cross-check hardware specifications with manufacturer data
3. Validate mathematical formulas and calculations
4. Confirm all external links are accessible and current

### Peer Review Process
- Technical content should be reviewed by subject matter experts
- Critical concepts should have multiple reviewer validation
- Changes to fundamental concepts require additional review cycles

## Common Citation Examples

### ROS 2 Concepts
```
Open Robotics, 2022, "ROS 2 Concepts", ROS 2 Humble Hawksbill Documentation, https://docs.ros.org/en/humble/Concepts.html, Accessed: 2025-12-17
```

### Gazebo Simulation
```
Open Source Robotics Foundation, 2023, "Gazebo User Guide", Gazebo Garden Documentation, https://gazebosim.org/docs/garden/, Accessed: 2025-12-17
```

### NVIDIA Isaac
```
NVIDIA, 2023, "Isaac ROS Developer Guide", Isaac ROS 3.1.0, https://nvidia-isaac-ros.github.io/, Accessed: 2025-12-17
```

### Academic Reference
```
Fox, D., Burgard, W., & Thrun, S., 1997, "The Dynamic Window Approach to Collision Avoidance", IEEE Robotics & Automation Magazine, Vol. 4, No. 1, pp. 23-33, DOI: 10.1109/100.580977
```

## Quality Flags

Use the following flags to indicate citation quality:
- `[HIGH]` - Verified against multiple authoritative sources
- `[MEDIUM]` - Single authoritative source, needs additional verification
- `[LOW]` - Community source, requires verification against authoritative source
- `[OBSOLETE]` - Outdated information, needs update
- `[DEPRECATED]` - No longer recommended approach

## Review Schedule

- All citations should be reviewed annually for link validity
- Technical content should be validated against current documentation
- Hardware specifications should be updated when new versions are released
- Performance benchmarks should be reproducible with current hardware/software