# Video Optimization Guide

## Current Issue
Your videos are too large and will load slowly:
- video4.mp4: 73 MB (hero section)
- video6.mov: 253 MB (main background)

**Target:** Compress to under 5-10 MB each for fast loading!

## Step 1: Install ffmpeg (Video Compression Tool)

Open Terminal and run:
```bash
brew install ffmpeg
```

If you don't have Homebrew, install it first:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

## Step 2: Compress Your Videos

Once ffmpeg is installed, run these commands:

### Compress video4.mp4 (Hero Video)
```bash
cd '/Users/thujeevkamaleswaran/Desktop/smart tour  booking system '

ffmpeg -i video4.mp4 -vcodec h264 -crf 28 -preset slow -vf "scale=1920:1080" -an video4_optimized.mp4
```

### Compress and Convert video6.mov (Main Background)
```bash
ffmpeg -i video6.mov -vcodec h264 -crf 28 -preset slow -vf "scale=1920:1080" -an video6_optimized.mp4
```

**What these commands do:**
- `-crf 28`: Compression quality (28 = good balance, higher = smaller file)
- `-preset slow`: Better compression
- `-vf "scale=1920:1080"`: Resize to Full HD
- `-an`: Remove audio (not needed for background videos)

## Step 3: Replace Videos

After compression, rename the optimized files:
```bash
mv video4.mp4 video4_original.mp4
mv video4_optimized.mp4 video4.mp4

mv video6.mov video6_original.mov
mv video6_optimized.mp4 video6.mp4
```

## Alternative: Online Compressor

If you don't want to install ffmpeg, use an online tool:
1. Go to: https://www.freeconvert.com/video-compressor
2. Upload your videos
3. Set quality to "Medium" or "Low"
4. Download and replace

## Step 4: Update HTML (I'll do this for you)

The video6 file type needs to be corrected in index.html.
