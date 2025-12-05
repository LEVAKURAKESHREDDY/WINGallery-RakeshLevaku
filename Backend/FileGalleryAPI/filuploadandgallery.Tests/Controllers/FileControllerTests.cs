using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using FileGalleryAPI.Controllers;
using FileGalleryAPI.Data;
using FileGalleryAPI.Models;
using FileGalleryAPI.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FileGalleryAPI.Tests.Controllers
{
    public class FileControllerTests
    {
        private AppDbContext CreateInMemoryDb()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(System.Guid.NewGuid().ToString())
                .Options;
            return new AppDbContext(options);
        }
        private ClaimsPrincipal CreateUserPrincipal(
            int? id,
            string name = "testuser",
            string role = "User")
        {
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.Name, name),
                new Claim(ClaimTypes.Role, role)
            };

            if (id.HasValue)
            {
                claims.Add(new Claim(ClaimTypes.NameIdentifier, id.Value.ToString()));
            }

            var identity = new ClaimsIdentity(claims, "TestAuth");
            return new ClaimsPrincipal(identity);
        }

        private FileController CreateControllerWithUser(
            AppDbContext db,
            int? userId,
            string role = "User")
        {
            var fileService = new FileService(db, blobService: null!);

            var controller = new FileController(fileService, azureBlobService: null!)
            {
                ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext
                    {
                        User = CreateUserPrincipal(userId, "user" + (userId ?? 0), role)
                    }
                }
            };

            return controller;
        }

        [Fact]
        public async Task GetAllForCurrentUser_ReturnsOk_WithFiles()
        {
            using var db = CreateInMemoryDb();
            db.Files.Add(new FileRecord
            {
                FileName = "a.jpg",
                UserId = 10
            });
            db.Files.Add(new FileRecord
            {
                FileName = "b.jpg",
                UserId = 10
            });
            db.Files.Add(new FileRecord
            {
                FileName = "c.jpg",
                UserId = 20
            });

            await db.SaveChangesAsync();
            var controller = CreateControllerWithUser(db, userId: 10, role: "User");
            var result = await controller.GetAllForCurrentUser();
            var ok = Assert.IsType<OkObjectResult>(result);
            var files = Assert.IsType<List<FileRecord>>(ok.Value);
            Assert.Equal(2, files.Count);
            Assert.All(files, f => Assert.Equal(10, f.UserId));
        }

        [Fact]
        public async Task GetContentById_ReturnsNotFound_WhenFileMissing()
        {
            using var db = CreateInMemoryDb();
            var fileService = new FileService(db, blobService: null!);
            var controller = new FileController(fileService, azureBlobService: null!);
            var result = await controller.GetContentById(1);
            var notFound = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("File not found.", notFound.Value);
        }

        [Fact]
        public async Task Delete_ReturnsUnauthorized_WhenUserIdMissingOrInvalid()
        {
            using var db = CreateInMemoryDb();
            var fileService = new FileService(db, blobService: null!);

            var controller = new FileController(fileService, azureBlobService: null!)
            {
                ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext
                    {
                        User = new ClaimsPrincipal(
                            new ClaimsIdentity(new[]
                            {
                                new Claim(ClaimTypes.Name, "noIdUser"),
                                new Claim(ClaimTypes.Role, "User")
                            }, "TestAuth"))
                    }
                }
            };
            var result = await controller.Delete(1);
            var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
            Assert.Equal("Invalid user id in token.", unauthorized.Value);
        }
        [Fact]
        public async Task Delete_ReturnsForbid_WhenNonOwnerTriesToDelete()
        {
                                                                
            using var db = CreateInMemoryDb();
            var file = new FileRecord
            {
                FileName = "secret.jpg",
                UserId = 99
            };
            db.Files.Add(file);
            await db.SaveChangesAsync();
            var controller = CreateControllerWithUser(db, userId: 10, role: "User");
            var result = await controller.Delete(file.Id);
            var forbid = Assert.IsType<ForbidResult>(result);
        }
    }
}
