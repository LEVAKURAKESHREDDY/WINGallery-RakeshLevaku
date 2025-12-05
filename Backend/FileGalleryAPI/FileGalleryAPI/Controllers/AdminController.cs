using FileGalleryAPI.Data;
using FileGalleryAPI.Models;
using FileGalleryAPI.Validation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FileGalleryAPI.Controllers
{
    [ApiController]
    [Route("api/admin")]

    [Authorize(Roles = "Admin")] 
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext db;

        public AdminController(AppDbContext db)
        {
            this.db = db;
        }
        //to get all the users
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await db.Users
            
                .Select(u => new
                {
                    u.Id,
                    u.UserName,
                    u.Email,
                    u.Role,
                    PhotoCount = u.Files.Count()
                })
                .ToListAsync();

            return Ok(users);
        }

        //get user by id
        [HttpGet("users/{id:int}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var user = await db.Users.FindAsync(id);
            if (user == null)
                return NotFound("User not found.");

            var photos = await db.Files
                .Where(f => f.UserId == user.Id)
                .Select(f => new
                {
                    f.Id,
                    f.FileName,
                    f.FileUrl,
                    f.ContentType,
                    f.UploadedOn,
                    f.UserId
                })
                .ToListAsync();

            return Ok(new
            {
                user.Id,
                user.UserName,
                user.Role,
                Photos = photos
            });
        }

        //update user by id
        [HttpPut("users/{id:int}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] User updatedUser)
        {
            if (id != updatedUser.Id)
                return BadRequest("Id in URL and body do not match.");

            var (ok, errors) = UserValidator.Check(updatedUser);
            if (!ok) return BadRequest(errors);

            var user = await db.Users.FindAsync(id);
            if (user == null)
                return NotFound("User not found.");

            user.UserName = updatedUser.UserName;
            user.Password = updatedUser.Password; 
            user.Email = updatedUser.Email;
            user.Role = updatedUser.Role;

            await db.SaveChangesAsync();

            return Ok(new
            {
                user.Id,
                user.UserName,
                user.Email,
                user.Role
            });
        }
        //delete user by id
        [HttpDelete("users/{id:int}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await db.Users.FindAsync(id);
            if (user == null)
                return NotFound("User not found.");

            db.Users.Remove(user);
            await db.SaveChangesAsync();

            return NoContent();
        }
        //get all uploads 
        [HttpGet("users/all")]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllUsersWithPhotos()
        {
            var users = await db.Users
                .Select(u => new
                {
                    u.Id,
                    u.UserName,
                    u.Role,
                    Photos = db.Files
                        .Where(f => f.UserId == u.Id)
                        .Select(f => new
                        {
                            f.Id,
                            f.FileName,
                            f.FileUrl,
                            f.ContentType,
                            f.UploadedOn,
                            f.UserId
                        })
                        .ToList()
                })
                .ToListAsync();

            return Ok(users);
        }
    }
}
