using FileGalleryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace FileGalleryAPI.Data
{
    public class AppDbContext : DbContext
    {
        public DbSet<User> Users => Set<User>();
        public DbSet<FileRecord> Files => Set<FileRecord>();
        
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.Property(u => u.UserName).IsRequired().HasMaxLength(100);
                entity.HasIndex(u => u.UserName).IsUnique();
                entity.Property(u => u.Password).IsRequired().HasMaxLength(200);
                entity.Property(u => u.Role).IsRequired().HasMaxLength(20);

                entity.HasMany(u => u.Files)
                      .WithOne(f => f.User)
                      .HasForeignKey(f => f.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            
            modelBuilder.Entity<FileRecord>(entity =>
            {
                entity.HasKey(f => f.Id);
                entity.Property(f => f.FileName).IsRequired().HasMaxLength(255);
                entity.Property(f => f.ContentType).IsRequired().HasMaxLength(100);
                entity.Property(f => f.FileUrl).IsRequired();
                entity.Property(f => f.UploadedOn).IsRequired();
            });
            
        }
    }
}
