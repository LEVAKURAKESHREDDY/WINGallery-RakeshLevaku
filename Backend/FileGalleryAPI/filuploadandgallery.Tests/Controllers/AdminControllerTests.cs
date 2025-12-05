using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using FileGalleryAPI.Controllers;
using FileGalleryAPI.Data;
using FileGalleryAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace FileGalleryAPI.Tests.Controllers
{
    public class AdminControllerTests
    {
        private AppDbContext CreateInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: System.Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public async Task GetAllUsers_ReturnsOk_WithUsersAndPhotoCount()
        {
            using var db = CreateInMemoryDbContext();
            var user = new User { UserName = "test", Email = "t@t.com", Role = "User" };
            db.Users.Add(user);
            db.Files.Add(new FileRecord { User = user, FileName = "a.jpg" });
            db.Files.Add(new FileRecord { User = user, FileName = "b.jpg" });
            await db.SaveChangesAsync();
            var controller = new AdminController(db);
            var result = await controller.GetAllUsers();
            var ok = Assert.IsType<OkObjectResult>(result);
            var list = Assert.IsAssignableFrom<IEnumerable<object>>(ok.Value);
            Assert.Single(list);
        }
        [Fact]
        public async Task GetUserById_ReturnsNotFound_WhenUserMissing()
        {
            using var db = CreateInMemoryDbContext();
            var controller = new AdminController(db);
            var result = await controller.GetUserById(999);
            Assert.IsType<NotFoundObjectResult>(result);
        }
        [Fact]
        public async Task GetUserById_ReturnsOk_WithPhotos()
        {
            using var db = CreateInMemoryDbContext();
            var user = new User { UserName = "rakesh", Email = "r@r.com", Role = "User" };
            db.Users.Add(user);
            await db.SaveChangesAsync();
            db.Files.Add(new FileRecord { UserId = user.Id, FileName = "img1.jpg" });
            db.Files.Add(new FileRecord { UserId = user.Id, FileName = "img2.jpg" });
            await db.SaveChangesAsync();
            var controller = new AdminController(db);
            var result = await controller.GetUserById(user.Id);
            var ok = Assert.IsType<OkObjectResult>(result);
            Assert.NotNull(ok.Value);
            var valueType = ok.Value.GetType();
            var photosProp = valueType.GetProperty("Photos");
            Assert.NotNull(photosProp);
            var photosObj = photosProp.GetValue(ok.Value);
            Assert.NotNull(photosObj);
            var photosEnumerable = Assert.IsAssignableFrom<System.Collections.IEnumerable>(photosObj);
            var count = photosEnumerable.Cast<object>().Count();
            Assert.Equal(2, count);
        }
        [Fact]
        public async Task UpdateUser_ReturnsBadRequest_WhenIdDoesNotMatchBody()
        {
            using var db = CreateInMemoryDbContext();
            var controller = new AdminController(db);
            var updated = new User
            {
                Id = 1, 
                UserName = "new",
                Password = "pass",
                Email = "n@n.com",
                Role = "User"
            };
            var result = await controller.UpdateUser(999, updated);
            Assert.IsType<BadRequestObjectResult>(result);
        }
        [Fact]
        public async Task UpdateUser_ReturnsBadRequest_WhenValidationFails()
        {
            using var db = CreateInMemoryDbContext();
            var controller = new AdminController(db);

            var invalidUser = new User
            {
                Id = 10,
                UserName = "",              
                Password = "",              
                Email = "bad-email",        
                Role = "User"
            };
            var result = await controller.UpdateUser(10, invalidUser);
            var badRequest = Assert.IsType<BadRequestObjectResult>(result);
            Assert.NotNull(badRequest.Value); 
        }
        [Fact]
        public async Task DeleteUser_RemovesUser_WhenExists()
        {
            using var db = CreateInMemoryDbContext();
            var user = new User { UserName = "toDelete", Email = "d@d.com", Role = "User" };
            db.Users.Add(user);
            await db.SaveChangesAsync();
            var controller = new AdminController(db);
            var result = await controller.DeleteUser(user.Id);
            Assert.IsType<NoContentResult>(result);
            Assert.Empty(db.Users);
        }

        [Fact]
        public async Task GetAllUsersWithPhotos_ReturnsOk()
        {
            using var db = CreateInMemoryDbContext();
            var user = new User { UserName = "u1", Email = "u1@t.com", Role = "User" };
            db.Users.Add(user);
            db.Files.Add(new FileRecord { User = user, FileName = "img.jpg" });
            await db.SaveChangesAsync();
            var controller = new AdminController(db);
            var result = await controller.GetAllUsersWithPhotos();
            var ok = Assert.IsType<OkObjectResult>(result);
            var users = Assert.IsAssignableFrom<IEnumerable<object>>(ok.Value);
            Assert.Single(users);
        }
    }
}
