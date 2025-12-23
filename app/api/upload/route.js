/**
 * File Upload API Route
 * POST /api/upload
 * 
 * Handles file uploads (PDFs) and stores them in /uploads folder.
 * Returns the file URL for use in resources.
 */

import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    // Only students can upload files
    if (user.role !== 'student') {
      return errorResponse('Only students can upload files', 403);
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return errorResponse('No file provided', 400);
    }

    // Validate file type (only PDFs allowed)
    if (file.type !== 'application/pdf') {
      return errorResponse('Only PDF files are allowed', 400);
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return errorResponse('File size exceeds 10MB limit', 400);
    }

    // Create uploads directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'uploads');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const filename = `${timestamp}-${randomString}-${file.name}`;
    const filepath = join(uploadDir, filename);

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // Return file URL
    const fileUrl = `${process.env.UPLOAD_URL || 'http://localhost:3000'}/uploads/${filename}`;

    return successResponse({ 
      url: fileUrl,
      filename: filename 
    });
  } catch (error) {
    console.error('Upload error:', error);
    return errorResponse('Internal server error', 500);
  }
}





