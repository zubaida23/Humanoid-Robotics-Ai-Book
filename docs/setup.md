# Setup Guide

This guide will help you set up your development environment for working with the concepts and examples in this book.

## System Requirements

### Minimum Requirements
- **Operating System**: Ubuntu 22.04 LTS (recommended) or Windows 10/11 with WSL2
- **RAM**: 16GB minimum, 32GB recommended
- **Storage**: 100GB+ free space for simulations and tools
- **Processor**: Multi-core CPU with good performance

### Recommended Requirements
- **Operating System**: Ubuntu 22.04 LTS
- **RAM**: 32GB or more
- **GPU**: NVIDIA RTX 3080 or equivalent with CUDA support
- **Storage**: 200GB+ SSD for optimal performance

## Software Dependencies

### 1. ROS 2 Installation

We'll be using ROS 2 Humble Hawksbill (LTS version) for stability and long-term support.

For Ubuntu:
```bash
# Add ROS 2 repository
sudo apt update && sudo apt install -y locales
sudo locale-gen en_US.UTF-8
export LANG=en_US.UTF-8

sudo apt update && sudo apt install -y curl gnupg lsb-release
curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key | sudo gpg --dearmor -o /usr/share/keyrings/ros-archive-keyring.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

sudo apt update
sudo apt upgrade
sudo apt install -y ros-humble-desktop
sudo apt install -y python3-rosdep python3-rosinstall python3-rosinstall-generator python3-wstool build-essential
```

Initialize rosdep:
```bash
sudo rosdep init
rosdep update
```

### 2. Gazebo Installation

Install Gazebo Garden for robotics simulation:
```bash
curl -sSL http://get.gazebosim.org | sh
sudo apt install gazebo-garden
```

### 3. NVIDIA Isaac ROS Dependencies

For AI and perception capabilities:
```bash
# Install NVIDIA drivers and CUDA
sudo apt install nvidia-driver-535
sudo apt install nvidia-cuda-toolkit

# Install Isaac ROS packages
sudo apt install ros-humble-isaac-ros-gems
sudo apt install ros-humble-isaac-ros-common
sudo apt install ros-humble-isaac-ros-image-ros-bridge
```

### 4. Node.js and Docusaurus

For this documentation site:
```bash
# Install Node.js (version 18+)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install npm packages for the book
npm install
```

### 5. Development Workspace Setup

Create and initialize your workspace:
```bash
# Create workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws
source /opt/ros/humble/setup.bash
colcon build
source install/setup.bash
```

## Verification Steps

After installation, verify that your setup is working:

1. **ROS 2 Check**:
   ```bash
   source /opt/ros/humble/setup.bash
   ros2 --version
   ```

2. **Gazebo Check**:
   ```bash
   gazebo --version
   ```

3. **Docusaurus Check**:
   ```bash
   npm start
   ```
   This should start the documentation site on http://localhost:3000

## Troubleshooting

### Common Issues

1. **Permission denied errors**: Make sure you're using the correct package manager commands with sudo where needed.

2. **CUDA not found**: Ensure NVIDIA drivers are properly installed and reboot after installation.

3. **ROS 2 packages not found**: Source your workspace setup file: `source ~/ros2_ws/install/setup.bash`

4. **Gazebo simulation slow**: Check GPU resources and ensure proper drivers are installed.

### Getting Help

- Check the FAQ section in each module
- Review the troubleshooting guide specific to each technology
- Open an issue in the book repository if you encounter problems with the examples

## Next Steps

Once your environment is set up, you can:
- Start with Module 1 to learn about ROS 2 and the robotic nervous system
- Explore the tutorials and examples in each module
- Work on the capstone project to integrate all concepts