namespace FileGalleryAPI.Validation
{
    public static class FileValidator
    {
        private static readonly string[] Allowed = { ".jpg", ".png", ".jpeg", ".pdf" };

        public static (bool ok, List<string> errors) Check(IFormFile? file)
        {
            var errors = new List<string>();

            if (file == null)
            {
                errors.Add("File required.");
                return (false, errors);
            }

            var ext = Path.GetExtension(file.FileName).ToLower();

            if (!Allowed.Contains(ext))
                errors.Add("Invalid file type.");

            if (file.Length > 20_000_000)
                errors.Add("Max allowed size is 20MB.");

            return (errors.Count == 0, errors);
        }
    }
}
