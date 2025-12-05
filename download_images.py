#!/usr/bin/env python3
"""
ÉLÉGANCE Product Image Downloader
==================================
Development utility script to download product images from Unsplash.

This script reads the CSV manifest and downloads all product images
to the correct local directories. It is NOT part of the Next.js runtime.

Usage:
    python3 download_images.py

Requirements:
    - Python 3.6+
    - Standard library only (no external dependencies)
"""

import csv
import os
import sys
import urllib.request
import urllib.error
from pathlib import Path
from urllib.parse import urlparse


def extract_unsplash_photo_id(url):
    """Extract photo ID from Unsplash URL."""
    # URL format: https://unsplash.com/photos/{description}-{photoId}
    # We want the last segment after the last dash
    path = urlparse(url).path
    # Remove /photos/ prefix
    photo_part = path.replace('/photos/', '')
    # Get everything after the last dash (the photo ID)
    if '-' in photo_part:
        return photo_part.split('-')[-1]
    return photo_part


def get_download_url(unsplash_url):
    """
    Convert Unsplash photo page URL to direct download URL.
    
    Unsplash allows direct downloads via:
    https://unsplash.com/photos/{photoId}/download?force=true
    """
    photo_id = extract_unsplash_photo_id(unsplash_url)
    return f"https://unsplash.com/photos/{photo_id}/download?force=true"


def download_image(url, save_path, product_id):
    """Download an image from URL and save to local path."""
    try:
        # Add User-Agent to avoid being blocked
        headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        }
        
        req = urllib.request.Request(url, headers=headers)
        
        with urllib.request.urlopen(req, timeout=30) as response:
            # Check if we got redirected (Unsplash does this for downloads)
            final_url = response.geturl()
            
            # If redirected, fetch from the final URL
            if final_url != url:
                req = urllib.request.Request(final_url, headers=headers)
                with urllib.request.urlopen(req, timeout=30) as final_response:
                    image_data = final_response.read()
            else:
                image_data = response.read()
            
            # Write to file
            with open(save_path, 'wb') as f:
                f.write(image_data)
            
            file_size = len(image_data) / 1024  # KB
            print(f"✓ Downloaded {product_id}: {save_path.name} ({file_size:.1f} KB)")
            return True
            
    except urllib.error.HTTPError as e:
        print(f"✗ HTTP Error {e.code} for {product_id}: {e.reason}")
        return False
    except urllib.error.URLError as e:
        print(f"✗ URL Error for {product_id}: {e.reason}")
        return False
    except Exception as e:
        print(f"✗ Error downloading {product_id}: {str(e)}")
        return False


def main():
    """Main download process."""
    print("=" * 60)
    print("ÉLÉGANCE Product Image Downloader")
    print("=" * 60)
    print()
    
    # Paths
    project_root = Path(__file__).parent
    csv_path = project_root / "tools" / "image-sources" / "elegance-product-images.csv"
    base_image_dir = project_root / "public" / "images" / "products"
    
    # Verify CSV exists
    if not csv_path.exists():
        print(f"✗ Error: CSV file not found at {csv_path}")
        sys.exit(1)
    
    # Ensure image directories exist
    men_dir = base_image_dir / "men"
    women_dir = base_image_dir / "women"
    men_dir.mkdir(parents=True, exist_ok=True)
    women_dir.mkdir(parents=True, exist_ok=True)
    
    print(f"Reading CSV: {csv_path.relative_to(project_root)}")
    print(f"Saving images to: {base_image_dir.relative_to(project_root)}/")
    print()
    
    # Read CSV and process each product
    downloaded = 0
    skipped = 0
    failed = 0
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        
        for row in reader:
            product_id = row['productId']
            gender = row['gender']
            image_filename = row['imageFileName']
            source_url = row['suggestedSourceUrl']
            
            # Determine save path
            if gender == 'men':
                save_path = men_dir / image_filename
            elif gender == 'women':
                save_path = women_dir / image_filename
            else:
                print(f"✗ Unknown gender '{gender}' for {product_id}, skipping")
                failed += 1
                continue
            
            # Skip if already exists
            if save_path.exists():
                file_size = save_path.stat().st_size / 1024  # KB
                print(f"⊘ Skipped {product_id}: {image_filename} (already exists, {file_size:.1f} KB)")
                skipped += 1
                continue
            
            # Get download URL
            download_url = get_download_url(source_url)
            
            # Download image
            if download_image(download_url, save_path, product_id):
                downloaded += 1
            else:
                failed += 1
    
    # Summary
    print()
    print("=" * 60)
    print("Download Summary")
    print("=" * 60)
    print(f"✓ Downloaded: {downloaded}")
    print(f"⊘ Skipped (already exist): {skipped}")
    print(f"✗ Failed: {failed}")
    print()
    
    if downloaded > 0:
        print("Images successfully downloaded to:")
        print(f"  - {men_dir.relative_to(project_root)}/")
        print(f"  - {women_dir.relative_to(project_root)}/")
        print()
        print("Next steps:")
        print("  1. Run: npm run dev")
        print("  2. Visit: http://localhost:3000/shop")
        print("  3. Verify all product images load correctly")
    
    if failed > 0:
        print()
        print("⚠️  Some downloads failed. This may be due to:")
        print("   - Network connectivity issues")
        print("   - Rate limiting from Unsplash")
        print("   - Changed/removed photos")
        print()
        print("You can:")
        print("   - Re-run this script to retry failed downloads")
        print("   - Manually download from the CSV and save with correct filenames")
    
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
