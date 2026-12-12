# ============================================================================
# Course: Multimedia Systems & Programming
# Session: 04 - Digital Images with OpenCV & Matplotlib
# Instructor: Eng. Muhammad Ali Abdul Kareem — Sinai University
# ============================================================================

import os
import cv2
import matplotlib.pyplot as plt

# ============================================================================
# 1. READ IMAGE & INSPECT NUMPY ARRAY PROPERTIES
# ============================================================================
# Colab: upload file to /content/image_name.jpg; Local: image_name.jpg in folder
image_path = '/content/image_name.jpg' if os.path.exists('/content/image_name.jpg') else 'image_name.jpg'
img = cv2.imread(image_path)

if img is None:
    print(f"Error: image not found at '{image_path}'! Check the path.")
else:
    # An image is a 3D NumPy array: (Height, Width, Channels)
    print("img.shape :", img.shape)   # (H, W, 3) BGR
    print("img[0][0] :", img[0][0])   # [B, G, R] of the top-left pixel

    # ============================================================================
    # 2. GRAYSCALE CONVERSION & 3. BINARY THRESHOLD
    # ============================================================================
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    print("gray.shape:", gray.shape)  # (H, W)

    _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY)

    # ============================================================================
    # 4. RESIZE & 5. ROTATE
    # ============================================================================
    # cv2.resize takes (Width, Height)
    resized = cv2.resize(img, (300, 300))

    # cv2.rotate with cv2.ROTATE_90_CLOCKWISE
    rotated = cv2.rotate(img, cv2.ROTATE_90_CLOCKWISE)

    # ============================================================================
    # 6. PLOT WITH MATPLOTLIB (cv2.cvtColor, title, cmap, axis)
    # ============================================================================
    # Matplotlib expects RGB order; OpenCV provides BGR
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    # 1. Color Image (RGB)
    plt.imshow(img_rgb)
    plt.title('Original (RGB)')
    plt.axis('off')     # hides x & y coordinate ticks
    plt.show()

    # 2. Grayscale (cmap='gray' is essential!)
    plt.imshow(gray, cmap='gray')
    plt.title('Grayscale (cmap="gray")')
    plt.axis('off')
    plt.show()

    # 3. Binary Threshold
    plt.imshow(binary, cmap='gray')
    plt.title('Binary Threshold (T=127)')
    plt.axis('off')
    plt.show()

    # ============================================================================
    # 7. STUDENT PRACTICE TASK SOLUTION
    # ============================================================================
    # 1. Threshold at 100
    _, binary_100 = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY)

    # 2. Resize to (150, 150)
    task_resized = cv2.resize(img, (150, 150))

    # 3. Rotate 180 degrees
    task_rotated = cv2.rotate(img, cv2.ROTATE_180)

    print("\nStudent Task Shapes:")
    print("img.shape, gray.shape         :", img.shape, gray.shape)
    print("task_resized.shape, rotated   :", task_resized.shape, task_rotated.shape)

    # 4. Display result with Matplotlib
    plt.imshow(binary_100, cmap='gray')
    plt.title('Student Task: Binary (T=100)')
    plt.axis('off')
    plt.show()
