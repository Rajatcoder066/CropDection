using CropDisease.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CropDisease.Api.Data;

public sealed class CropDiseaseDbContext(DbContextOptions<CropDiseaseDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();

    public DbSet<PasswordResetOtp> PasswordResetOtps => Set<PasswordResetOtp>();

    public DbSet<Disease> Diseases => Set<Disease>();

    public DbSet<UploadedImage> UploadedImages => Set<UploadedImage>();

    public DbSet<PredictionRecord> PredictionRecords => Set<PredictionRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(user => user.NormalizedEmail).IsUnique();
            entity.Property(user => user.FullName).IsRequired();
            entity.Property(user => user.Email).IsRequired();
            entity.Property(user => user.NormalizedEmail).IsRequired();
            entity.Property(user => user.PasswordHash).IsRequired();
        });

        modelBuilder.Entity<PasswordResetOtp>(entity =>
        {
            entity.Property(otp => otp.OtpHash).IsRequired();
            entity.HasOne(otp => otp.User)
                .WithMany(user => user.PasswordResetOtps)
                .HasForeignKey(otp => otp.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Disease>(entity =>
        {
            entity.HasIndex(disease => disease.Label).IsUnique();
            entity.Property(disease => disease.Label).IsRequired();
            entity.Property(disease => disease.DisplayName).IsRequired();
            entity.HasData(DiseaseSeed.All);
        });

        modelBuilder.Entity<UploadedImage>(entity =>
        {
            entity.Property(image => image.Content).HasColumnType("varbinary(max)");
            entity.Property(image => image.OriginalFileName).IsRequired();
            entity.Property(image => image.ContentType).IsRequired();
            entity.HasOne(image => image.User)
                .WithMany(user => user.UploadedImages)
                .HasForeignKey(image => image.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PredictionRecord>(entity =>
        {
            entity.Property(prediction => prediction.PredictedLabel).IsRequired();
            entity.Property(prediction => prediction.ModelName).IsRequired();
            entity.Property(prediction => prediction.ScoresJson).HasColumnType("nvarchar(max)");
            entity.HasOne(prediction => prediction.User)
                .WithMany(user => user.Predictions)
                .HasForeignKey(prediction => prediction.UserId)
                .OnDelete(DeleteBehavior.NoAction);
            entity.HasOne(prediction => prediction.UploadedImage)
                .WithOne(image => image.Prediction)
                .HasForeignKey<PredictionRecord>(prediction => prediction.UploadedImageId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(prediction => prediction.Disease)
                .WithMany(disease => disease.Predictions)
                .HasForeignKey(prediction => prediction.DiseaseId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
