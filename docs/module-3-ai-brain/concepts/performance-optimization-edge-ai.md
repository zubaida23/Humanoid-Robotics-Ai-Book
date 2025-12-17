# Performance Optimization for Edge AI in Humanoid Robots

## Overview

Performance optimization for edge AI in humanoid robots is critical for achieving real-time operation while maintaining power efficiency and thermal management. Unlike cloud-based systems, edge devices have strict constraints on computation, memory, power, and heat dissipation. This chapter explores optimization techniques specifically tailored for humanoid robot applications running on edge computing platforms like NVIDIA Jetson Orin.

## Performance Metrics and Baselines

### Key Performance Indicators (KPIs)

```python
class PerformanceMetrics:
    def __init__(self):
        self.metrics = {
            'latency': {
                'inference_time': 0.0,  # seconds
                'end_to_end_latency': 0.0,  # seconds
                'pipeline_latency': 0.0  # seconds
            },
            'throughput': {
                'fps': 0.0,  # frames per second
                'inferences_per_second': 0.0,
                'bandwidth_utilization': 0.0  # MB/s
            },
            'efficiency': {
                'power_efficiency': 0.0,  # TOPS/W
                'compute_efficiency': 0.0,  # operations per joule
                'memory_efficiency': 0.0  # operations per MB
            },
            'reliability': {
                'uptime': 0.0,  # percentage
                'error_rate': 0.0,  # percentage
                'jitter': 0.0  # variation in latency
            }
        }

    def calculate_latency_metrics(self, start_times, end_times):
        """Calculate various latency metrics."""
        latencies = [end - start for start, end in zip(start_times, end_times)]

        return {
            'mean_latency': sum(latencies) / len(latencies),
            'min_latency': min(latencies),
            'max_latency': max(latencies),
            'p95_latency': sorted(latencies)[int(0.95 * len(latencies))],
            'p99_latency': sorted(latencies)[int(0.99 * len(latencies))]
        }

    def calculate_throughput_metrics(self, processing_times, data_processed):
        """Calculate throughput metrics."""
        total_time = sum(processing_times)
        total_data = sum(data_processed)

        return {
            'average_fps': len(processing_times) / total_time,
            'data_rate': total_data / total_time,
            'processing_efficiency': total_data / sum(processing_times)
        }

    def calculate_efficiency_metrics(self, operations_performed, energy_consumed, memory_used):
        """Calculate efficiency metrics."""
        return {
            'compute_efficiency': operations_performed / energy_consumed,
            'memory_efficiency': operations_performed / memory_used,
            'power_efficiency': operations_performed / (energy_consumed / 3600)  # operations per watt-hour
        }

    def benchmark_model_performance(self, model, input_data, num_runs=100):
        """Comprehensive model performance benchmark."""
        import time
        import numpy as np

        inference_times = []
        power_readings = []

        for i in range(num_runs):
            # Start timing
            start_time = time.time()

            # Perform inference
            output = model(input_data)

            # End timing
            end_time = time.time()
            inference_time = end_time - start_time
            inference_times.append(inference_time)

            # Record power consumption if available
            power = self.get_current_power_consumption()
            power_readings.append(power)

        # Calculate metrics
        avg_inference_time = np.mean(inference_times)
        p95_inference_time = np.percentile(inference_times, 95)
        power_avg = np.mean(power_readings)

        return {
            'avg_inference_time_ms': avg_inference_time * 1000,
            'p95_inference_time_ms': p95_inference_time * 1000,
            'avg_power_consumption_w': power_avg,
            'energy_per_inference_mj': (power_avg * avg_inference_time) * 1000,
            'inferences_per_second': 1.0 / avg_inference_time
        }

    def get_current_power_consumption(self):
        """Get current power consumption from system."""
        # This would interface with power monitoring
        # For now, return a simulated value
        return 45.0  # watts
```

### Establishing Performance Baselines

```python
class PerformanceBaseline:
    def __init__(self):
        self.baselines = {
            'perception': {
                'object_detection': {'fps': 30, 'latency_ms': 33, 'power_w': 15},
                'semantic_segmentation': {'fps': 15, 'latency_ms': 67, 'power_w': 20},
                'depth_estimation': {'fps': 25, 'latency_ms': 40, 'power_w': 18},
                'pose_estimation': {'fps': 20, 'latency_ms': 50, 'power_w': 16}
            },
            'navigation': {
                'path_planning': {'hz': 10, 'latency_ms': 100, 'power_w': 8},
                'localization': {'hz': 50, 'latency_ms': 20, 'power_w': 10},
                'obstacle_avoidance': {'hz': 20, 'latency_ms': 50, 'power_w': 12}
            },
            'control': {
                'balance_control': {'hz': 200, 'latency_ms': 5, 'power_w': 5},
                'motion_planning': {'hz': 50, 'latency_ms': 20, 'power_w': 8},
                'trajectory_following': {'hz': 100, 'latency_ms': 10, 'power_w': 6}
            }
        }

    def measure_current_performance(self, component):
        """Measure current performance of a specific component."""
        # Implementation to measure current performance
        # This would involve running benchmarks for the specific component
        pass

    def calculate_performance_improvement(self, baseline, current):
        """Calculate performance improvement over baseline."""
        improvement = {}
        for metric, baseline_value in baseline.items():
            current_value = current.get(metric, 0)
            if metric in ['fps', 'hz']:  # Higher is better
                improvement[metric] = ((current_value - baseline_value) / baseline_value) * 100
            elif metric in ['latency_ms', 'power_w']:  # Lower is better
                improvement[metric] = ((baseline_value - current_value) / baseline_value) * 100

        return improvement
```

## Hardware-Specific Optimizations

### GPU Acceleration Optimization

```python
import torch
import torch.nn as nn
import tensorrt as trt
import pycuda.driver as cuda

class GPUOptimizer:
    def __init__(self):
        self.gpu_properties = self.get_gpu_properties()
        self.memory_info = self.get_memory_info()

    def get_gpu_properties(self):
        """Get GPU properties for optimization decisions."""
        import pycuda.driver as cuda
        cuda.init()

        device = cuda.Device(0)  # Assuming first GPU
        attributes = device.get_attributes()

        return {
            'compute_capability': device.compute_capability(),
            'max_threads_per_block': attributes[cuda.device_attribute.MAX_THREADS_PER_BLOCK],
            'max_block_dim_x': attributes[cuda.device_attribute.MAX_BLOCK_DIM_X],
            'max_grid_dim_x': attributes[cuda.device_attribute.MAX_GRID_DIM_X],
            'shared_memory_per_block': attributes[cuda.device_attribute.MAX_SHARED_MEMORY_PER_BLOCK],
            'warp_size': attributes[cuda.device_attribute.WARP_SIZE]
        }

    def get_memory_info(self):
        """Get current memory information."""
        import pycuda.driver as cuda
        free_mem, total_mem = cuda.mem_get_info()

        return {
            'free_memory_mb': free_mem / (1024 * 1024),
            'total_memory_mb': total_mem / (1024 * 1024),
            'used_memory_mb': (total_mem - free_mem) / (1024 * 1024),
            'memory_utilization': (total_mem - free_mem) / total_mem
        }

    def optimize_tensor_operations(self, tensor_size, operation_type):
        """Optimize tensor operations based on size and type."""
        # Determine optimal batch size based on GPU memory
        available_memory = self.memory_info['free_memory_mb'] * 0.8  # Use 80% of available memory

        if operation_type == 'convolution':
            # For convolution, consider kernel size, input channels, output channels
            optimal_batch_size = self.calculate_conv_optimal_batch_size(tensor_size, available_memory)
        elif operation_type == 'matrix_multiply':
            optimal_batch_size = self.calculate_gemm_optimal_batch_size(tensor_size, available_memory)
        else:
            optimal_batch_size = self.calculate_default_optimal_batch_size(tensor_size, available_memory)

        return optimal_batch_size

    def calculate_conv_optimal_batch_size(self, tensor_size, available_memory_mb):
        """Calculate optimal batch size for convolution operations."""
        # Simplified calculation - in practice, this would consider kernel size, stride, padding
        input_size_mb = (tensor_size[0] * tensor_size[1] * tensor_size[2] * 4) / (1024 * 1024)  # Assuming float32
        output_size_mb = input_size_mb  # Rough approximation

        # Leave 20% memory for other operations
        usable_memory = available_memory_mb * 0.8
        max_batch = int(usable_memory / (input_size_mb + output_size_mb))

        return max(1, min(max_batch, 32))  # Cap at reasonable batch size

    def optimize_memory_access_patterns(self, model):
        """Optimize memory access patterns for better GPU utilization."""
        # Techniques for memory optimization
        optimized_model = self.apply_memory_optimizations(model)
        return optimized_model

    def apply_memory_optimizations(self, model):
        """Apply various memory optimization techniques."""
        # 1. Memory pooling
        model = self.apply_memory_pooling(model)

        # 2. Tensor fusion
        model = self.apply_tensor_fusion(model)

        # 3. Kernel fusion
        model = self.apply_kernel_fusion(model)

        return model

    def apply_memory_pooling(self, model):
        """Apply memory pooling to reduce allocation overhead."""
        # This would involve using PyTorch's memory pooling or custom implementation
        # For now, return the model as-is
        return model

    def apply_tensor_fusion(self, model):
        """Apply tensor fusion to reduce memory transfers."""
        # This would involve fusing operations that can be combined
        # For example, fusing convolution + activation
        for name, module in model.named_children():
            if isinstance(module, nn.Conv2d):
                # Look for activation that follows
                # This is a simplified example
                pass
        return model

    def enable_tensor_cores(self, model):
        """Enable Tensor Core operations for mixed precision."""
        # Set model to use mixed precision
        model = model.half()  # Convert to FP16

        # Use PyTorch's automatic mixed precision
        from torch.cuda.amp import GradScaler, autocast

        return model, GradScaler()

    def optimize_cuda_streams(self):
        """Optimize CUDA stream usage for parallel operations."""
        # Create multiple CUDA streams for overlapping operations
        compute_stream = cuda.Stream()
        copy_stream = cuda.Stream()

        return compute_stream, copy_stream
```

### Memory Optimization Techniques

```python
class MemoryOptimizer:
    def __init__(self):
        self.memory_layouts = {
            'NHWC': 'channels_last',
            'NCHW': 'channels_first'
        }
        self.current_layout = 'NCHW'

    def optimize_memory_layout(self, tensor_shape, operation_type):
        """Optimize memory layout based on tensor shape and operation."""
        # For convolution operations on GPU, NHWC (channels_last) can be more efficient
        if operation_type == 'convolution' and len(tensor_shape) == 4:
            # Check if channels_last would be more efficient
            batch, channels, height, width = tensor_shape
            if channels <= 8:  # For low channel count, NCHW might be better
                return 'NCHW'
            else:  # For high channel count, NHWC might be better
                return 'NHWC'

        return 'NCHW'  # Default layout

    def implement_memory_efficient_attention(self, sequence_length, embedding_dim):
        """Implement memory-efficient attention for transformer models."""
        # Use techniques like FlashAttention or linear attention
        # This is a conceptual implementation
        if sequence_length > 1024:  # Use linear attention for long sequences
            return self.linear_attention_forward
        else:  # Use standard attention for shorter sequences
            return self.standard_attention_forward

    def linear_attention_forward(self, query, key, value):
        """Linear attention implementation (O(n) memory)."""
        # Linear attention: phi(Q) @ phi(K).T @ V
        # where phi is a feature map (e.g., ReLU)
        phi_query = torch.relu(query)
        phi_key = torch.relu(key)

        key_value = torch.einsum('bsd,bsv->bdv', phi_key, value)
        attention_output = torch.einsum('bsd,bdv->bsv', phi_query, key_value)

        return attention_output

    def standard_attention_forward(self, query, key, value):
        """Standard attention implementation (O(n²) memory)."""
        attention_scores = torch.einsum('bsd,bsd->bs', query, key)
        attention_weights = torch.softmax(attention_scores, dim=-1)
        attention_output = torch.einsum('bs,bsv->bsv', attention_weights, value)

        return attention_output

    def optimize_tensor_memory(self, tensors):
        """Optimize tensor memory usage."""
        optimized_tensors = []

        for tensor in tensors:
            # Apply memory optimization techniques
            optimized_tensor = self.apply_tensor_optimizations(tensor)
            optimized_tensors.append(optimized_tensor)

        return optimized_tensors

    def apply_tensor_optimizations(self, tensor):
        """Apply various tensor optimization techniques."""
        # 1. Memory layout optimization
        optimized_tensor = self.optimize_for_memory_layout(tensor)

        # 2. Sparse tensor optimization (if applicable)
        optimized_tensor = self.optimize_for_sparsity(optimized_tensor)

        # 3. Quantization (if applicable)
        # optimized_tensor = self.apply_quantization(optimized_tensor)

        return optimized_tensor

    def optimize_for_memory_layout(self, tensor):
        """Optimize tensor for efficient memory access."""
        # Convert to channels_last if beneficial for GPU operations
        if tensor.dim() == 4:  # 4D tensor (batch, channels, height, width)
            return tensor.to(memory_format=torch.channels_last)
        return tensor

    def optimize_for_sparsity(self, tensor):
        """Optimize tensor for sparsity if applicable."""
        # Check if tensor has sufficient zeros to benefit from sparse representation
        total_elements = tensor.numel()
        zero_elements = (tensor == 0).sum().item()
        sparsity_ratio = zero_elements / total_elements

        if sparsity_ratio > 0.5:  # More than 50% zeros
            # Convert to sparse tensor (this is conceptual)
            return tensor.to_sparse()
        return tensor

    def implement_gradient_checkpointing(self, model):
        """Implement gradient checkpointing to save memory during training."""
        # This technique trades compute for memory by recomputing activations during backprop
        import torch.utils.checkpoint as checkpoint

        # Apply checkpointing to memory-intensive layers
        for name, module in model.named_modules():
            if isinstance(module, (nn.TransformerEncoderLayer, nn.TransformerDecoderLayer)):
                # Wrap the forward method with checkpointing
                original_forward = module.forward
                module.forward = lambda *args, **kwargs: checkpoint.checkpoint(original_forward, *args, **kwargs)

        return model
```

## Model Optimization Techniques

### Network Pruning

```python
import torch
import torch.nn.utils.prune as prune

class NetworkPruning:
    def __init__(self):
        self.pruning_methods = {
            'magnitude': prune.l1_unstructured,
            'random': prune.random_unstructured,
            'structured': prune.ln_structured
        }

    def prune_model_by_magnitude(self, model, pruning_ratio=0.2):
        """Prune model based on weight magnitude."""
        parameters_to_prune = []

        for name, module in model.named_modules():
            if isinstance(module, (torch.nn.Conv2d, torch.nn.Linear)):
                parameters_to_prune.append((module, 'weight'))

        # Apply global pruning
        prune.global_unstructured(
            parameters_to_prune,
            pruning_method=prune.L1Unstructured,
            amount=pruning_ratio
        )

        # Remove pruning masks to make the pruning permanent
        for module, param_name in parameters_to_prune:
            prune.remove(module, param_name)

        return model

    def structured_pruning(self, model, pruning_ratio=0.2):
        """Apply structured pruning to remove entire channels/filters."""
        for name, module in model.named_modules():
            if isinstance(module, torch.nn.Conv2d):
                # Calculate number of channels to prune
                num_channels = module.weight.shape[0]  # Output channels
                num_channels_to_prune = int(num_channels * pruning_ratio)

                if num_channels_to_prune > 0:
                    # Apply structured pruning based on L2 norm of channels
                    prune.ln_structured(
                        module,
                        name='weight',
                        amount=num_channels_to_prune,
                        n=2,
                        dim=0  # Prune along output channel dimension
                    )
                    prune.remove(module, 'weight')

    def automated_pruning_with_fine_tuning(self, model, train_loader, criterion, optimizer,
                                          pruning_ratio=0.2, fine_tune_epochs=5):
        """Automated pruning with retraining."""
        # Initial pruning
        pruned_model = self.prune_model_by_magnitude(model, pruning_ratio)

        # Fine-tune the pruned model
        for epoch in range(fine_tune_epochs):
            for batch_idx, (data, target) in enumerate(train_loader):
                optimizer.zero_grad()
                output = pruned_model(data)
                loss = criterion(output, target)
                loss.backward()
                optimizer.step()

                if batch_idx % 100 == 0:
                    print(f'Pruning Epoch: {epoch}, Batch: {batch_idx}, Loss: {loss.item():.6f}')

        return pruned_model

    def iterative_pruning(self, model, train_loader, criterion, optimizer,
                         initial_ratio=0.1, final_ratio=0.5, num_iterations=5):
        """Apply iterative pruning over multiple rounds."""
        current_ratio = initial_ratio
        pruning_step = (final_ratio - initial_ratio) / num_iterations

        for iteration in range(num_iterations):
            # Prune model
            model = self.prune_model_by_magnitude(model, current_ratio)

            # Fine-tune for one epoch
            for batch_idx, (data, target) in enumerate(train_loader):
                optimizer.zero_grad()
                output = model(data)
                loss = criterion(output, target)
                loss.backward()
                optimizer.step()

            current_ratio += pruning_step
            print(f'Iteration {iteration + 1}: Pruning ratio = {current_ratio:.2f}')

        return model

    def pruning_with_sensitivity_analysis(self, model, validation_loader, criterion):
        """Analyze sensitivity to pruning before applying."""
        sensitivity_scores = {}

        for name, module in model.named_modules():
            if isinstance(module, (torch.nn.Conv2d, torch.nn.Linear)):
                # Temporarily prune 10% and measure performance impact
                original_params = module.weight.data.clone()

                # Apply temporary pruning
                prune.l1_unstructured(module, name='weight', amount=0.1)

                # Evaluate performance
                original_performance = self.evaluate_model(model, validation_loader, criterion)

                # Remove pruning and restore weights
                prune.remove(module, 'weight')
                module.weight.data = original_params

                # Calculate sensitivity score
                # (This is a simplified approach - in practice, you'd compare to baseline)
                sensitivity_scores[name] = 1.0 - original_performance  # Lower performance = higher sensitivity

        return sensitivity_scores

    def evaluate_model(self, model, data_loader, criterion):
        """Evaluate model performance."""
        model.eval()
        total_loss = 0
        correct = 0
        total = 0

        with torch.no_grad():
            for data, target in data_loader:
                output = model(data)
                loss = criterion(output, target)
                total_loss += loss.item()

                pred = output.argmax(dim=1, keepdim=True)
                correct += pred.eq(target.view_as(pred)).sum().item()
                total += target.size(0)

        accuracy = correct / total
        avg_loss = total_loss / len(data_loader)

        return accuracy
```

### Quantization Techniques

```python
import torch.quantization as quantization
from torch.quantization import QuantStub, DeQuantStub

class ModelQuantization:
    def __init__(self):
        self.quantization_configs = {
            'static': quantization.default_qconfig,
            'dynamic': quantization.default_dynamic_qconfig,
            'qat': quantization.default_qat_qconfig
        }

    def static_quantization(self, model, calibration_data_loader):
        """Apply static quantization to the model."""
        # Set the model to evaluation mode
        model.eval()

        # Fuse modules for better quantization (e.g., Conv + ReLU)
        model = self.fuse_modules(model)

        # Specify quantization configuration
        model.qconfig = quantization.get_default_qconfig('fbgemm')

        # Prepare the model for static quantization
        quantization.prepare(model, inplace=True)

        # Calibrate the model with calibration data
        with torch.no_grad():
            for i, (data, _) in enumerate(calibration_data_loader):
                if i >= 100:  # Use first 100 batches for calibration
                    break
                model(data)

        # Convert the model to quantized version
        quantization.convert(model, inplace=True)

        return model

    def dynamic_quantization(self, model):
        """Apply dynamic quantization (weights only)."""
        # Dynamic quantization quantizes only weights, not activations
        # This is suitable for models with recurrent layers or transformers
        quantized_model = quantization.quantize_dynamic(
            model,
            {torch.nn.Linear, torch.nn.LSTM, torch.nn.GRU},
            dtype=torch.qint8
        )

        return quantized_model

    def quantization_aware_training(self, model, train_loader, criterion, optimizer,
                                   num_epochs=10):
        """Apply quantization-aware training."""
        # Set qconfig for QAT
        model.qconfig = quantization.get_default_qat_qconfig('fbgemm')

        # Prepare model for QAT
        quantization.prepare_qat(model, inplace=True)

        # Train with quantization noise
        for epoch in range(num_epochs):
            model.train()
            for batch_idx, (data, target) in enumerate(train_loader):
                optimizer.zero_grad()
                output = model(data)
                loss = criterion(output, target)
                loss.backward()
                optimizer.step()

                if batch_idx % 100 == 0:
                    print(f'QAT Epoch: {epoch}, Batch: {batch_idx}, Loss: {loss.item():.6f}')

        # Convert to fully quantized model
        model.eval()
        quantization.convert(model, inplace=True)

        return model

    def fuse_modules(self, model):
        """Fuse modules for better quantization performance."""
        # Fuse Conv + BN + ReLU or Conv + ReLU
        for name, module in model.named_modules():
            if isinstance(module, torch.nn.Conv2d):
                # Look for batch norm and activation that follow
                # This is a simplified example
                pass

        # Use PyTorch's built-in fusion
        import torch.nn.intrinsic as nni
        import torch.nn.intrinsic.qat as nniqat

        # Example fusion for common patterns
        fuse_list = []
        for name, module in model.named_modules():
            if isinstance(module, torch.nn.Conv2d):
                # Check if followed by batch norm and activation
                # This would require more sophisticated analysis
                pass

        # Apply fusion (conceptual)
        # torch.quantization.fuse_modules(model, fuse_list, inplace=True)

        return model

    def mixed_precision_quantization(self, model, sensitive_layers=None):
        """Apply mixed precision quantization."""
        if sensitive_layers is None:
            sensitive_layers = []  # Layers that should remain at higher precision

        # For sensitive layers, keep higher precision
        # For others, apply quantization
        for name, module in model.named_modules():
            if name not in sensitive_layers:
                if isinstance(module, (torch.nn.Conv2d, torch.nn.Linear)):
                    # Apply quantization to this module
                    quantization.quantize_dynamic(
                        {module},
                        {type(module)},
                        dtype=torch.qint8
                    )

        return model

    def calculate_quantization_metrics(self, original_model, quantized_model, test_loader):
        """Calculate metrics comparing original and quantized models."""
        original_model.eval()
        quantized_model.eval()

        original_outputs = []
        quantized_outputs = []

        with torch.no_grad():
            for data, _ in test_loader:
                orig_out = original_model(data)
                quant_out = quantized_model(data)

                original_outputs.append(orig_out)
                quantized_outputs.append(quant_out)

        # Calculate various metrics
        original_flat = torch.cat(original_outputs).flatten()
        quantized_flat = torch.cat(quantized_outputs).flatten()

        # Mean Squared Error
        mse = torch.mean((original_flat - quantized_flat) ** 2)

        # Mean Absolute Error
        mae = torch.mean(torch.abs(original_flat - quantized_flat))

        # Cosine similarity
        cosine_sim = torch.nn.functional.cosine_similarity(
            original_flat.unsqueeze(0),
            quantized_flat.unsqueeze(0)
        ).item()

        # Model size reduction
        original_size = sum(p.numel() for p in original_model.parameters()) * 4  # Assuming float32
        quantized_size = sum(p.numel() for p in quantized_model.parameters())  # Varies by quantization

        return {
            'mse': mse.item(),
            'mae': mae.item(),
            'cosine_similarity': cosine_sim,
            'size_reduction_ratio': quantized_size / original_size
        }
```

## Real-Time Optimization Strategies

### Adaptive Batch Sizing

```python
class AdaptiveBatchSizing:
    def __init__(self, initial_batch_size=8, max_batch_size=32, min_batch_size=1):
        self.current_batch_size = initial_batch_size
        self.max_batch_size = max_batch_size
        self.min_batch_size = min_batch_size
        self.performance_history = []
        self.target_latency = 0.03  # 30ms target for real-time applications
        self.target_utilization = 0.8  # 80% GPU utilization target

    def adjust_batch_size(self, current_metrics):
        """Adjust batch size based on current performance metrics."""
        current_latency = current_metrics.get('latency_ms', float('inf'))
        current_utilization = current_metrics.get('gpu_utilization', 0)
        current_throughput = current_metrics.get('throughput_fps', 0)

        # If latency is too high, reduce batch size
        if current_latency > self.target_latency * 1.2:  # 20% above target
            self.current_batch_size = max(
                self.min_batch_size,
                int(self.current_batch_size * 0.8)  # Reduce by 20%
            )
        # If utilization is low and we have capacity, increase batch size
        elif current_utilization < self.target_utilization * 0.8:  # 80% of target
            self.current_batch_size = min(
                self.max_batch_size,
                int(self.current_batch_size * 1.1)  # Increase by 10%
            )

        # Store performance history
        self.performance_history.append({
            'batch_size': self.current_batch_size,
            'latency_ms': current_latency,
            'utilization': current_utilization,
            'throughput': current_throughput,
            'timestamp': time.time()
        })

        # Keep only recent history
        if len(self.performance_history) > 100:
            self.performance_history = self.performance_history[-100:]

        return self.current_batch_size

    def optimize_for_latency(self):
        """Optimize batch size for minimum latency."""
        # For latency-critical applications, use batch size of 1
        self.current_batch_size = 1
        return 1

    def optimize_for_throughput(self):
        """Optimize batch size for maximum throughput."""
        # Find the batch size that maximizes throughput
        best_batch_size = self.min_batch_size
        best_throughput = 0

        # Test different batch sizes
        for batch_size in range(self.min_batch_size, self.max_batch_size + 1):
            throughput = self.estimate_throughput(batch_size)
            if throughput > best_throughput:
                best_throughput = throughput
                best_batch_size = batch_size

        self.current_batch_size = best_batch_size
        return best_batch_size

    def estimate_throughput(self, batch_size):
        """Estimate throughput for a given batch size."""
        # This would involve running benchmarks or using a performance model
        # For now, use a simplified model
        base_latency = 0.01  # 10ms base latency
        per_item_latency = 0.001  # 1ms per item overhead

        estimated_latency = base_latency + (batch_size * per_item_latency)
        estimated_throughput = batch_size / estimated_latency

        return estimated_throughput

    def dynamic_batch_sizing_with_feedback(self, inference_func, input_data_generator):
        """Implement dynamic batch sizing with real-time feedback."""
        import asyncio
        import queue
        import threading

        input_queue = queue.Queue(maxsize=10)
        output_queue = queue.Queue(maxsize=10)

        async def batch_processing_loop():
            while True:
                # Collect inputs based on current batch size
                batch_inputs = []
                collected_count = 0

                while collected_count < self.current_batch_size:
                    try:
                        input_data = input_queue.get_nowait()
                        batch_inputs.append(input_data)
                        collected_count += 1
                    except queue.Empty:
                        # Wait briefly before checking again
                        await asyncio.sleep(0.001)

                # Process batch
                start_time = time.time()
                batch_outputs = inference_func(batch_inputs)
                end_time = time.time()

                # Update performance metrics
                latency = end_time - start_time
                current_metrics = {
                    'latency_ms': latency * 1000,
                    'gpu_utilization': self.get_gpu_utilization(),
                    'throughput_fps': len(batch_inputs) / latency
                }

                # Adjust batch size based on performance
                new_batch_size = self.adjust_batch_size(current_metrics)

                # Put outputs in queue
                for output in batch_outputs:
                    try:
                        output_queue.put_nowait(output)
                    except queue.Full:
                        # Drop output if queue is full
                        pass

        # Start the processing loop
        asyncio.create_task(batch_processing_loop())

        return input_queue, output_queue
```

### Pipeline Optimization

```python
import asyncio
import concurrent.futures
from collections import deque

class PipelineOptimizer:
    def __init__(self):
        self.pipeline_stages = []
        self.buffer_sizes = {}
        self.stage_latencies = {}
        self.stage_throughputs = {}

    def create_optimized_pipeline(self, stages_config):
        """Create an optimized pipeline based on stage configurations."""
        optimized_pipeline = []

        for i, stage_config in enumerate(stages_config):
            stage = self.create_pipeline_stage(
                stage_config['function'],
                stage_config['workers'],
                stage_config['buffer_size']
            )
            optimized_pipeline.append(stage)

        return optimized_pipeline

    def create_pipeline_stage(self, func, num_workers=1, buffer_size=10):
        """Create a pipeline stage with specified number of workers."""
        stage = {
            'function': func,
            'executor': concurrent.futures.ThreadPoolExecutor(max_workers=num_workers),
            'input_buffer': asyncio.Queue(maxsize=buffer_size),
            'output_buffer': asyncio.Queue(maxsize=buffer_size),
            'workers': num_workers,
            'buffer_size': buffer_size
        }

        return stage

    def optimize_pipeline_for_latency(self, stages_config):
        """Optimize pipeline for minimum latency."""
        optimized_config = []

        for stage_config in stages_config:
            # For latency optimization, minimize buffer sizes and use fewer workers
            # to reduce queuing delay
            optimized_stage = stage_config.copy()
            optimized_stage['buffer_size'] = max(1, stage_config['buffer_size'] // 4)
            optimized_stage['workers'] = 1  # Single worker to avoid scheduling overhead

            optimized_config.append(optimized_stage)

        return optimized_config

    def optimize_pipeline_for_throughput(self, stages_config):
        """Optimize pipeline for maximum throughput."""
        optimized_config = []

        for stage_config in stages_config:
            # For throughput optimization, increase buffer sizes and workers
            # but be careful not to oversubscribe resources
            optimized_stage = stage_config.copy()
            optimized_stage['buffer_size'] = min(100, stage_config['buffer_size'] * 2)
            optimized_stage['workers'] = min(8, stage_config['workers'] * 2)

            optimized_config.append(optimized_stage)

        return optimized_config

    def async_pipeline_execution(self, input_stream, pipeline_stages):
        """Execute pipeline asynchronously with optimal scheduling."""
        async def execute_stage(stage, input_queue, output_queue):
            """Execute a single pipeline stage."""
            while True:
                try:
                    # Get input from previous stage
                    input_data = await input_queue.get()

                    # Process the input
                    result = await asyncio.get_event_loop().run_in_executor(
                        stage['executor'],
                        stage['function'],
                        input_data
                    )

                    # Put result in next stage's queue
                    await output_queue.put(result)

                except Exception as e:
                    print(f"Error in pipeline stage: {e}")
                    break

        # Create tasks for each stage
        tasks = []
        current_input_queue = input_stream

        for i, stage in enumerate(pipeline_stages):
            if i == len(pipeline_stages) - 1:
                # Last stage outputs to final queue
                output_queue = asyncio.Queue()
            else:
                # Intermediate stage outputs to next stage's input
                output_queue = pipeline_stages[i + 1]['input_buffer']

            task = asyncio.create_task(
                execute_stage(stage, current_input_queue, output_queue)
            )
            tasks.append(task)
            current_input_queue = output_queue

        return tasks

    def calculate_pipeline_metrics(self, pipeline_stages):
        """Calculate pipeline performance metrics."""
        total_latency = sum(self.stage_latencies.values())
        bottleneck_stage = max(self.stage_latencies.items(), key=lambda x: x[1])

        # Calculate pipeline throughput (limited by bottleneck stage)
        pipeline_throughput = 1.0 / bottleneck_stage[1]

        return {
            'total_latency': total_latency,
            'bottleneck_stage': bottleneck_stage[0],
            'bottleneck_latency': bottleneck_stage[1],
            'pipeline_throughput': pipeline_throughput,
            'utilization_balance': self.calculate_utilization_balance()
        }

    def calculate_utilization_balance(self):
        """Calculate how balanced the pipeline utilization is."""
        if not self.stage_throughputs:
            return 0.0

        throughputs = list(self.stage_throughputs.values())
        if len(throughputs) < 2:
            return 1.0  # Perfect balance for single stage

        # Calculate coefficient of variation (lower is more balanced)
        mean_throughput = sum(throughputs) / len(throughputs)
        variance = sum((t - mean_throughput) ** 2 for t in throughputs) / len(throughputs)
        std_dev = variance ** 0.5

        coefficient_of_variation = std_dev / mean_throughput if mean_throughput > 0 else 0
        balance_score = 1.0 / (1.0 + coefficient_of_variation)  # Convert to balance score

        return balance_score

    def backpressure_control(self, pipeline_stages, target_utilization=0.8):
        """Implement backpressure control to prevent buffer overflow."""
        async def control_loop():
            while True:
                for i, stage in enumerate(pipeline_stages):
                    # Check buffer utilization
                    input_utilization = stage['input_buffer'].qsize() / stage['buffer_size']

                    if input_utilization > target_utilization:
                        # Apply backpressure by reducing input rate
                        await asyncio.sleep(0.001)  # Brief pause
                    elif input_utilization < target_utilization * 0.5:
                        # Can potentially increase input rate
                        pass  # For now, just continue

                await asyncio.sleep(0.01)  # Check every 10ms

        return asyncio.create_task(control_loop())
```

## Power and Thermal Optimization

### Dynamic Voltage and Frequency Scaling (DVFS)

```python
class PowerOptimizer:
    def __init__(self):
        self.power_modes = {
            'max_performance': {'cpu_freq': 'max', 'gpu_freq': 'max', 'power_limit': 'unlimited'},
            'balanced': {'cpu_freq': 'medium', 'gpu_freq': 'medium', 'power_limit': 30},
            'power_efficient': {'cpu_freq': 'min', 'gpu_freq': 'min', 'power_limit': 15},
            'adaptive': {'cpu_freq': 'adaptive', 'gpu_freq': 'adaptive', 'power_limit': 'adaptive'}
        }
        self.current_mode = 'balanced'
        self.power_budget = 25  # watts

    def set_power_mode(self, mode):
        """Set the current power mode."""
        if mode in self.power_modes:
            self.current_mode = mode
            self.apply_power_settings(self.power_modes[mode])
        else:
            raise ValueError(f"Unknown power mode: {mode}")

    def apply_power_settings(self, settings):
        """Apply power settings to the system."""
        # This would interface with system power management
        # For Jetson devices, this might involve:
        # - Setting CPU/GPU frequency limits
        # - Configuring power capping
        # - Adjusting thermal management

        if settings['cpu_freq'] == 'max':
            self.set_cpu_frequency('max')
        elif settings['cpu_freq'] == 'min':
            self.set_cpu_frequency('min')
        elif settings['cpu_freq'] == 'medium':
            self.set_cpu_frequency('medium')

        if settings['gpu_freq'] == 'max':
            self.set_gpu_frequency('max')
        elif settings['gpu_freq'] == 'min':
            self.set_gpu_frequency('min')
        elif settings['gpu_freq'] == 'medium':
            self.set_gpu_frequency('medium')

    def set_cpu_frequency(self, level):
        """Set CPU frequency to specified level."""
        # This would write to system files like /sys/devices/system/cpu/cpu0/cpufreq/scaling_max_freq
        # For now, this is a placeholder
        pass

    def set_gpu_frequency(self, level):
        """Set GPU frequency to specified level."""
        # This would interface with GPU frequency controls
        # For Jetson, this might use nvpmodel or jetson_clocks
        pass

    def adaptive_power_control(self, workload_predictor):
        """Implement adaptive power control based on predicted workload."""
        async def control_loop():
            while True:
                # Predict next workload period
                predicted_workload = await workload_predictor.predict_next_period()

                # Select appropriate power mode based on prediction
                if predicted_workload > 0.8:  # High workload expected
                    self.set_power_mode('max_performance')
                elif predicted_workload > 0.4:  # Medium workload
                    self.set_power_mode('balanced')
                else:  # Low workload
                    self.set_power_mode('power_efficient')

                await asyncio.sleep(1.0)  # Adjust every second

        return asyncio.create_task(control_loop())

    def power_capping(self, max_power_watts):
        """Implement power capping to stay within limits."""
        # This would interface with hardware power monitoring and capping
        # For Jetson, this might use the power capping driver
        self.power_budget = max_power_watts

    def thermal_throttling_protection(self):
        """Implement thermal throttling protection."""
        async def thermal_loop():
            while True:
                current_temp = self.get_current_temperature()
                temp_threshold = 75  # Celsius

                if current_temp > temp_threshold:
                    # Apply thermal throttling
                    self.apply_thermal_throttling()

                await asyncio.sleep(5.0)  # Check every 5 seconds

        return asyncio.create_task(thermal_loop())

    def get_current_temperature(self):
        """Get current system temperature."""
        try:
            with open('/sys/class/thermal/thermal_zone0/temp', 'r') as f:
                temp_mC = int(f.read().strip())
                return temp_mC / 1000.0  # Convert to Celsius
        except:
            return 45.0  # Default temperature

    def apply_thermal_throttling(self):
        """Apply thermal throttling measures."""
        # Reduce performance to lower temperature
        self.set_power_mode('power_efficient')

        # Reduce inference frequency
        self.reduce_inference_frequency()

        # If temperature continues to rise, consider more drastic measures
        if self.get_current_temperature() > 85:
            print("CRITICAL: High temperature detected, reducing performance significantly")

    def reduce_inference_frequency(self):
        """Reduce inference frequency to lower power consumption."""
        # This would involve reducing the rate at which inferences are performed
        # Could be implemented by increasing the interval between inferences
        pass
```

### Model-Based Performance Prediction

```python
class PerformancePredictor:
    def __init__(self):
        self.performance_model = self.build_performance_model()
        self.model_features = [
            'model_size_mb',
            'input_resolution',
            'batch_size',
            'precision',
            'layer_count',
            'operation_types'
        ]

    def build_performance_model(self):
        """Build a model to predict performance based on model characteristics."""
        # This could be a simple regression model or a more complex ML model
        # For this example, we'll use a simple analytical model
        class SimplePerformanceModel:
            def predict_inference_time(self, features):
                """Predict inference time based on model features."""
                # Simplified model: base_time + size_factor + resolution_factor + batch_factor
                base_time = 0.005  # 5ms base time
                size_factor = features['model_size_mb'] * 0.0001
                resolution_factor = (features['input_resolution'][0] * features['input_resolution'][1]) * 0.0000001
                batch_factor = features['batch_size'] * 0.001
                precision_factor = 1.0 if features['precision'] == 'fp32' else 0.5  # FP16 is 2x faster

                predicted_time = (base_time + size_factor + resolution_factor + batch_factor) * precision_factor
                return predicted_time

            def predict_power_consumption(self, features):
                """Predict power consumption based on model features."""
                base_power = 5.0  # 5W base power
                size_factor = features['model_size_mb'] * 0.01
                compute_factor = (features['input_resolution'][0] * features['input_resolution'][1] *
                                features['batch_size']) * 0.000001
                precision_factor = 1.0 if features['precision'] == 'fp32' else 0.8  # FP16 uses less power

                predicted_power = (base_power + size_factor + compute_factor) * precision_factor
                return predicted_power

        return SimplePerformanceModel()

    def extract_model_features(self, model, input_shape, batch_size, precision='fp32'):
        """Extract features from model for performance prediction."""
        import torch

        # Model size
        param_count = sum(p.numel() for p in model.parameters())
        model_size_mb = param_count * 4 / (1024 * 1024)  # Assuming FP32 (4 bytes per parameter)

        # Layer count and types
        layer_count = len(list(model.modules()))
        operation_types = self.count_operation_types(model)

        features = {
            'model_size_mb': model_size_mb,
            'input_resolution': input_shape[-2:],  # Height, width
            'batch_size': batch_size,
            'precision': precision,
            'layer_count': layer_count,
            'operation_types': operation_types
        }

        return features

    def count_operation_types(self, model):
        """Count different types of operations in the model."""
        operation_counts = {
            'conv2d': 0,
            'linear': 0,
            'batch_norm': 0,
            'activation': 0,
            'pooling': 0
        }

        for module in model.modules():
            if isinstance(module, torch.nn.Conv2d):
                operation_counts['conv2d'] += 1
            elif isinstance(module, torch.nn.Linear):
                operation_counts['linear'] += 1
            elif isinstance(module, torch.nn.BatchNorm2d):
                operation_counts['batch_norm'] += 1
            elif isinstance(module, (torch.nn.ReLU, torch.nn.ReLU6, torch.nn.Sigmoid, torch.nn.Tanh)):
                operation_counts['activation'] += 1
            elif isinstance(module, (torch.nn.MaxPool2d, torch.nn.AvgPool2d)):
                operation_counts['pooling'] += 1

        return operation_counts

    def predict_performance(self, model, input_shape, batch_size, precision='fp32'):
        """Predict performance metrics for the given model configuration."""
        features = self.extract_model_features(model, input_shape, batch_size, precision)

        predicted_inference_time = self.performance_model.predict_inference_time(features)
        predicted_power = self.performance_model.predict_power_consumption(features)

        return {
            'predicted_inference_time_ms': predicted_inference_time * 1000,
            'predicted_power_w': predicted_power,
            'predicted_fps': 1.0 / predicted_inference_time if predicted_inference_time > 0 else 0,
            'energy_per_inference_mj': predicted_power * predicted_inference_time * 1000
        }

    def optimize_model_configuration(self, model, input_shape, target_fps, max_power):
        """Optimize model configuration to meet performance targets."""
        # Try different configurations
        configurations = []

        # Different precision options
        for precision in ['fp32', 'fp16', 'int8']:
            # Different batch sizes
            for batch_size in [1, 2, 4, 8]:
                prediction = self.predict_performance(model, input_shape, batch_size, precision)

                if (prediction['predicted_fps'] >= target_fps and
                    prediction['predicted_power_w'] <= max_power):
                    configurations.append({
                        'precision': precision,
                        'batch_size': batch_size,
                        'prediction': prediction
                    })

        # Return the configuration that best meets targets
        if configurations:
            # Prioritize by highest FPS within power constraints
            best_config = max(configurations,
                            key=lambda x: x['prediction']['predicted_fps'])
            return best_config

        return None  # No configuration meets targets

    def real_time_performance_adjustment(self, current_metrics, target_metrics):
        """Adjust configuration in real-time based on current vs target performance."""
        adjustment_needed = False
        adjustment_type = None

        if current_metrics['fps'] < target_metrics['min_fps']:
            # Need to improve performance
            adjustment_needed = True
            adjustment_type = 'performance_increase'
        elif current_metrics['power_consumption'] > target_metrics['max_power']:
            # Need to reduce power consumption
            adjustment_needed = True
            adjustment_type = 'power_reduction'
        elif current_metrics['temperature'] > target_metrics['max_temperature']:
            # Need to reduce thermal load
            adjustment_needed = True
            adjustment_type = 'thermal_reduction'

        return adjustment_needed, adjustment_type
```

## Learning Objectives Achieved

After understanding this concept, you should be able to:
- Define and measure key performance metrics for edge AI systems
- Apply hardware-specific optimizations for GPU acceleration
- Implement model optimization techniques including pruning and quantization
- Design real-time optimization strategies for latency and throughput
- Manage power and thermal constraints in edge computing systems
- Build predictive models for performance optimization

**Difficulty**: Advanced