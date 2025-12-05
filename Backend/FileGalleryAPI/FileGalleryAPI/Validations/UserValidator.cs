using FileGalleryAPI.Models;
using System.Text.RegularExpressions;

namespace FileGalleryAPI.Validation
{
    public static class UserValidator
    {
        public static (bool ok, List<string> errors) Check(User user)
        {
            var errors = new List<string>();

            if (string.IsNullOrWhiteSpace(user.UserName))
                errors.Add("UserName required.");

            if (string.IsNullOrWhiteSpace(user.Password))
                errors.Add("Password required.");
            else
            {
                if (user.Password.Length < 6)
                    errors.Add("Password must be at least 6 characters.");

                if (user.Password.Length > 10)
                    errors.Add("Password must be at most 10 characters.");

                if (!Regex.IsMatch(user.Password, @"\d"))
                    errors.Add("Password must contain at least one number.");
            }

            if (user.Role != "Admin" && user.Role != "User")
                errors.Add("Role must be Admin or User.");

            return (errors.Count == 0, errors);
        }
    }
}
