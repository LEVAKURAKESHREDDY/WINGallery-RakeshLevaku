using System;

namespace FileGalleryAPI.Models
{
    public class FileRecord
    {
        public int Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string FileUrl { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public DateTime UploadedOn { get; set; } = DateTime.UtcNow;

        public string? UploadedBy { get; set; }

        public int? UserId { get; set; }

        
        public User? User { get; set; }
    }
}
