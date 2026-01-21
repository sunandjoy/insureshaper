using System;
using System.IO;
using System.IO.Compression;

class Program
{
    static void Main()
    {
        try
        {
            string zipPath = "nodejs.zip";
            string extractPath = Directory.GetCurrentDirectory();

            Console.WriteLine($"Extracting {zipPath} to {extractPath}...");

            ZipFile.ExtractToDirectory(zipPath, extractPath);

            Console.WriteLine("Extraction completed successfully!");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
            Environment.Exit(1);
        }
    }
}
