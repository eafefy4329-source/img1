# ============================================================================
# Course: Multimedia Systems & Programming
# Session: 07 - Image Quantization with Python, NumPy & OpenCV
# Instructor: Eng. Muhammad Ali Abdul Kareem — Sinai University
# ============================================================================

import os
import cv2
import numpy as np
import matplotlib.pyplot as plt

# ============================================================================
# 1. READ IMAGE & PREPARE ENVIRONMENT
# ============================================================================
# Colab: upload file to /content/flowers.jpg; Local: flowers.jpg in folder
image_path = '/content/flowers.jpg' if os.path.exists('/content/flowers.jpg') else 'flowers.jpg'
bgr_image = cv2.imread(image_path)

if bgr_image is None:
    print(f"Warning: '{image_path}' not found! Generating a synthetic sample image for demonstration.")
    # Create a synthetic 300x300 colorful test image with smooth gradient & shapes
    x = np.linspace(0, 255, 300, dtype=np.uint8)
    gradient = np.tile(x, (300, 1))
    bgr_image = cv2.merge([gradient, gradient.T, 255 - gradient])
    cv2.circle(bgr_image, (150, 150), 60, (255, 255, 255), -1)

# Convert BGR (OpenCV default) to RGB (Matplotlib default)
image = cv2.cvtColor(bgr_image, cv2.COLOR_BGR2RGB)
print(f"Input image shape: {image.shape}, Max pixel value: {image.max()}")

# ============================================================================
# 2. IMAGE QUANTIZATION PIPELINE (5, 4, 3, 2 BITS)
# ============================================================================
# Quantization reduces the number of distinct intensity levels to 2 ** bits.
# Step 1: np.linspace creates evenly spaced bin edges from 0 to image.max()
# Step 2: np.digitize assigns each pixel to its corresponding bin index (1-based)
# Step 3: np.vectorize maps the bin indices (minus 1) back to the bin edge values

# --- 5-bit Quantization (32 levels) ---
bins_5 = np.linspace(0, image.max(), 2**5)
image1_digitization = np.digitize(image, bins_5)
image1_digitization = (np.vectorize(bins_5.tolist().__getitem__)(image1_digitization - 1).astype(int))

# --- 4-bit Quantization (16 levels) ---
bins_4 = np.linspace(0, image.max(), 2**4)
image2_digitization = np.digitize(image, bins_4)
image2_digitization = (np.vectorize(bins_4.tolist().__getitem__)(image2_digitization - 1).astype(int))

# --- 3-bit Quantization (8 levels) ---
bins_3 = np.linspace(0, image.max(), 2**3)
image3_digitization = np.digitize(image, bins_3)
image3_digitization = (np.vectorize(bins_3.tolist().__getitem__)(image3_digitization - 1).astype(int))

# --- 2-bit Quantization (4 levels) ---
bins_2 = np.linspace(0, image.max(), 2**2)
image4_digitization = np.digitize(image, bins_2)
image4_digitization = (np.vectorize(bins_2.tolist().__getitem__)(image4_digitization - 1).astype(int))

# ============================================================================
# 3. DISPLAY RESULTS (ORIGINAL + QUANTIZED DEPTHS)
# ============================================================================
plt.figure(figsize=(15, 6))

plt.subplot(2, 3, 1)
plt.imshow(image)
plt.title("Original (8-bit / 256 levels)")
plt.axis("off")

plt.subplot(2, 3, 2)
plt.imshow(image1_digitization)
plt.title("5-bit Quantization (32 levels)")
plt.axis("off")

plt.subplot(2, 3, 3)
plt.imshow(image2_digitization)
plt.title("4-bit Quantization (16 levels)")
plt.axis("off")

plt.subplot(2, 3, 4)
plt.imshow(image3_digitization)
plt.title("3-bit Quantization (8 levels)")
plt.axis("off")

plt.subplot(2, 3, 5)
plt.imshow(image4_digitization)
plt.title("2-bit Quantization (4 levels)")
plt.axis("off")

plt.tight_layout()
plt.show()

# ============================================================================
# 4. STUDENT LAB TASK: 2-BIT & 1-BIT QUANTIZATION ON NUMPY ARRAY
# ============================================================================
print("\n--- Student Task: 2-bit & 1-bit Quantization ---")
test_image = np.array([[0, 50, 100, 150, 200, 255]])
print("Input array:\n", test_image)

# 2-bit (2**2 = 4 levels)
bins_task_2 = np.linspace(0, test_image.max(), 2**2)
task_2bit = np.digitize(test_image, bins_task_2)
task_2bit = (np.vectorize(bins_task_2.tolist().__getitem__)(task_2bit - 1).astype(int))
print("2-bit result:\n", task_2bit)

# 1-bit (2**1 = 2 levels)
bins_task_1 = np.linspace(0, test_image.max(), 2**1)
task_1bit = np.digitize(test_image, bins_task_1)
task_1bit = (np.vectorize(bins_task_1.tolist().__getitem__)(task_1bit - 1).astype(int))
print("1-bit result:\n", task_1bit)
