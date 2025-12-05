using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using FileGalleryAPI.Data;
using FileGalleryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace FileGalleryAPI.Services
{
    public class FileService
    {
        private readonly AppDbContext db;
        private readonly AzureBlobService blobService;

        public FileService(AppDbContext db, AzureBlobService blobService)
        {
            this.db = db;
            this.blobService = blobService;
        }
        public async Task<FileRecord> SaveAsync(
            Stream stream,
            string fileName,
            string fileType,
            string uploadedBy,
            int userId)
        {
            if (stream == null) throw new ArgumentNullException(nameof(stream));
            if (string.IsNullOrWhiteSpace(fileName))
                throw new ArgumentException("File name is required.", nameof(fileName));

            if (string.IsNullOrWhiteSpace(fileType))
                fileType = "application/octet-stream";

            var uploaded = await blobService.UploadAsync(stream, fileName, fileType);
            string fileUrl = uploaded.url;

            var file = new FileRecord
            {
                FileName = fileName,
                ContentType = fileType,
                FileUrl = fileUrl,
                UploadedBy = uploadedBy,
                UserId = userId,
                UploadedOn = DateTime.UtcNow
            };

            db.Files.Add(file);
            await db.SaveChangesAsync();

            return file;
        }
        public async Task<List<FileRecord>> GetAllAsync()
        {
            return await db.Files
                .OrderByDescending(f => f.UploadedOn)
                .ToListAsync();
        }
        public async Task<List<FileRecord>> GetByUserIdAsync(int userId)
        {
            return await db.Files
                .Where(f => f.UserId == userId)
                .OrderByDescending(f => f.UploadedOn)
                .ToListAsync();
        }
        public async Task<FileRecord?> GetByIdAsync(int id)
        {
            return await db.Files.FindAsync(id);
        }
        public async Task<bool> DeleteAsync(int id)
        {
            var file = await db.Files.FindAsync(id);
            if (file == null)
                return false;
            await blobService.DeleteByUrlAsync(file.FileUrl);
            db.Files.Remove(file);
            await db.SaveChangesAsync();
            return true;
        }
    }
}
