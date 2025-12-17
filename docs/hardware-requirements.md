# Hardware Requirements and Setup Procedures

This document outlines the hardware requirements and setup procedures for the Physical AI & Humanoid Robotics book.

## System Requirements

### Development Workstation
- **Operating System**: Ubuntu 22.04 LTS (recommended) or Windows 10/11 with WSL2
- **CPU**: Multi-core processor (Intel i7 or AMD Ryzen 7 equivalent or better)
- **RAM**: 32GB minimum, 64GB recommended for simulation workloads
- **GPU**: NVIDIA RTX 3080 or equivalent with CUDA support (RTX 4090 recommended for advanced work)
- **Storage**: 100GB+ free space for simulations, tools, and development
- **Network**: Stable internet connection for package downloads and updates

### Robot Hardware (Optional for Simulation-First Approach)
- **NVIDIA Jetson Orin AGX**: For edge AI deployment and real-world testing
- **LiDAR Sensor**: XV-11 or similar for navigation and mapping
- **Camera**: RGB-D camera (Intel RealSense D435 or equivalent)
- **IMU**: Inertial Measurement Unit for orientation sensing
- **Actuators**: High-torque servos for humanoid joint control

## Software Dependencies

### ROS 2 Environment
- **ROS 2 Distribution**: Humble Hawksbill (LTS version)
- **Gazebo**: Garden or Fortress version for simulation
- **NVIDIA Isaac ROS**: Latest stable release for perception packages
- **Docker**: For containerized development environments
- **Git**: Version control system
- **Python**: 3.10 or higher
- **Node.js**: 18+ for Docusaurus documentation site

### NVIDIA-Specific Requirements
- **CUDA Toolkit**: Version 11.8 or higher
- **NVIDIA Drivers**: Version 535 or higher
- **cuDNN**: For deep learning acceleration
- **TensorRT**: For optimized inference

## Installation Procedures

### Ubuntu 22.04 LTS Setup
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install development tools
sudo apt install build-essential cmake git python3-pip python3-dev -y

# Install ROS 2 Humble prerequisites
sudo apt install software-properties-common -y
sudo add-apt-repository universe
sudo apt update
sudo apt install curl gnupg lsb-release -y

# Add ROS 2 repository
sudo curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

# Install ROS 2 Humble
sudo apt update
sudo apt install ros-humble-desktop ros-humble-ros-base -y
sudo apt install python3-rosdep python3-rosinstall python3-rosinstall-generator python3-wstool build-essential -y

# Initialize rosdep
sudo rosdep init
rosdep update
```

### NVIDIA GPU Setup
```bash
# Install NVIDIA drivers
sudo apt install nvidia-driver-535 -y

# Install CUDA toolkit
sudo apt install nvidia-cuda-toolkit -y

# Verify installation
nvidia-smi
nvcc --version
```

### Gazebo Installation
```bash
# Install Gazebo Garden
sudo apt install wget
wget https://packages.osrfoundation.org/gazebo.gpg -O /tmp/gazebo.gpg
sudo cp /tmp/gazebo.gpg /usr/share/keyrings/
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/gazebo.gpg] http://packages.osrfoundation.org/gazebo/ubuntu-stable $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/gazebo.list > /dev/null
sudo apt update
sudo apt install gazebo-garden -y
```

### Isaac ROS Setup
```bash
# Install Isaac ROS packages
sudo apt install ros-humble-isaac-ros-gems ros-humble-isaac-ros-common -y
sudo apt install ros-humble-isaac-ros-image-ros-bridge -y
```

## Workspace Configuration

### ROS 2 Workspace Setup
```bash
# Create workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws

# Source ROS 2
source /opt/ros/humble/setup.bash

# Build workspace
colcon build

# Add to bashrc
echo "source ~/ros2_ws/install/setup.bash" >> ~/.bashrc
echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc
```

## Performance Optimization

### GPU Acceleration Verification
```bash
# Check GPU status
nvidia-smi

# Test CUDA
nvidia-ml-py3
```

### Simulation Performance Tips
- Close unnecessary applications during intensive simulations
- Ensure adequate cooling for sustained GPU performance
- Use SSD storage for faster asset loading
- Monitor thermal throttling during extended sessions

## Troubleshooting Common Issues

### GPU Not Detected
- Verify NVIDIA drivers are properly installed: `nvidia-smi`
- Check CUDA installation: `nvcc --version`
- Restart system after driver installation

### ROS 2 Packages Not Found
- Ensure workspace is sourced: `source ~/ros2_ws/install/setup.bash`
- Check ROS 2 installation: `echo $ROS_DISTRO`
- Verify environment setup: `env | grep ROS`

### Gazebo Simulation Performance
- Check available RAM and GPU memory
- Verify hardware acceleration is enabled
- Reduce simulation complexity if needed

## Safety Considerations

When working with physical robots:
- Maintain safe operating distances
- Have emergency stop procedures in place
- Test all behaviors in simulation first
- Ensure proper electrical safety
- Follow all manufacturer guidelines for hardware components