using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CropDisease.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreateWithAuth : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Diseases",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Label = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    DisplayName = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: false),
                    Overview = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    Solution = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Diseases", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    NormalizedEmail = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PasswordResetOtps",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    OtpHash = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: false),
                    ExpiresAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    VerifiedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    UsedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PasswordResetOtps", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PasswordResetOtps_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UploadedImages",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    OriginalFileName = table.Column<string>(type: "nvarchar(260)", maxLength: 260, nullable: false),
                    ContentType = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Length = table.Column<long>(type: "bigint", nullable: false),
                    Content = table.Column<byte[]>(type: "varbinary(max)", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UploadedImages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UploadedImages_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PredictionRecords",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UploadedImageId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DiseaseId = table.Column<int>(type: "int", nullable: true),
                    PredictedLabel = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    Confidence = table.Column<float>(type: "real", nullable: false),
                    ModelName = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    ScoresJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PredictionRecords", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PredictionRecords_Diseases_DiseaseId",
                        column: x => x.DiseaseId,
                        principalTable: "Diseases",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_PredictionRecords_UploadedImages_UploadedImageId",
                        column: x => x.UploadedImageId,
                        principalTable: "UploadedImages",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PredictionRecords_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.InsertData(
                table: "Diseases",
                columns: new[] { "Id", "DisplayName", "Label", "Overview", "Solution" },
                values: new object[,]
                {
                    { 1, "Apple - Apple scab", "Apple___Apple_scab", "Apple scab is a fungal disease that causes dark, scaly lesions on leaves and fruit.", "Apply fungicides, remove infected leaves and fruit, and improve orchard sanitation." },
                    { 2, "Apple - Black rot", "Apple___Black_rot", "Black rot is a fungal disease that can cause fruit rot and leaf lesions.", "Prune infected branches, remove mummified fruit, and apply recommended fungicides." },
                    { 3, "Apple - Cedar apple rust", "Apple___Cedar_apple_rust", "Cedar apple rust causes orange spots on leaves and can reduce fruit quality.", "Remove nearby cedar hosts where practical and use preventive fungicide programs." },
                    { 4, "Apple - healthy", "Apple___healthy", "No visible disease detected.", "Maintain regular watering, pruning, nutrition, and monitoring." },
                    { 5, "Blueberry - healthy", "Blueberry___healthy", "No visible disease detected.", "Maintain acidic soil, proper watering, and routine monitoring." },
                    { 6, "Cherry - Powdery mildew", "Cherry_(including_sour)___Powdery_mildew", "Powdery mildew creates white powdery growth on leaves.", "Improve air circulation and apply appropriate fungicides." },
                    { 7, "Cherry - healthy", "Cherry_(including_sour)___healthy", "No visible disease detected.", "Maintain proper pruning, sanitation, and monitoring." },
                    { 8, "Corn - Cercospora leaf spot", "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot", "Cercospora leaf spot causes rectangular gray or tan lesions on corn leaves.", "Rotate crops, use resistant hybrids, and apply fungicides when needed." },
                    { 9, "Corn - Common rust", "Corn_(maize)___Common_rust_", "Common rust produces reddish-brown pustules on corn leaves.", "Use resistant varieties and fungicides when disease pressure is high." },
                    { 10, "Corn - Northern leaf blight", "Corn_(maize)___Northern_Leaf_Blight", "Northern leaf blight causes long cigar-shaped lesions on corn leaves.", "Use resistant hybrids, rotate crops, manage residue, and apply fungicides if severe." },
                    { 11, "Corn - healthy", "Corn_(maize)___healthy", "No visible disease detected.", "Maintain balanced fertility and regular field scouting." },
                    { 12, "Grape - Black rot", "Grape___Black_rot", "Black rot affects grape leaves, stems, and fruit with brown lesions and fruit shrivel.", "Remove infected material and apply preventive fungicides." },
                    { 13, "Grape - Esca", "Grape___Esca_(Black_Measles)", "Esca causes leaf striping, berry spotting, and internal wood decay.", "Prune infected wood and follow vineyard sanitation practices." },
                    { 14, "Grape - Leaf blight", "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)", "Leaf blight causes spots and blighting on grape leaves.", "Remove infected leaves and apply suitable fungicides." },
                    { 15, "Grape - healthy", "Grape___healthy", "No visible disease detected.", "Maintain canopy airflow and regular vineyard scouting." },
                    { 16, "Orange - Citrus greening", "Orange___Haunglongbing_(Citrus_greening)", "Huanglongbing is a serious bacterial citrus disease that causes yellowing and decline.", "Remove infected trees and control psyllid insects." },
                    { 17, "Peach - Bacterial spot", "Peach___Bacterial_spot", "Bacterial spot causes leaf, twig, and fruit spotting.", "Use resistant varieties, remove infected material, and apply copper-based controls carefully." },
                    { 18, "Peach - healthy", "Peach___healthy", "No visible disease detected.", "Maintain pruning, nutrition, and pest monitoring." },
                    { 19, "Bell pepper - Bacterial spot", "Pepper,_bell___Bacterial_spot", "Bacterial spot causes water-soaked leaf and fruit lesions.", "Use disease-free seed, avoid overhead irrigation, and apply labeled bactericides." },
                    { 20, "Bell pepper - healthy", "Pepper,_bell___healthy", "No visible disease detected.", "Maintain balanced watering, spacing, and field sanitation." },
                    { 21, "Potato - Early blight", "Potato___Early_blight", "Early blight causes dark concentric spots on older leaves.", "Rotate crops, remove infected debris, and apply fungicides when needed." },
                    { 22, "Potato - Late blight", "Potato___Late_blight", "Late blight causes water-soaked lesions and can spread rapidly in cool, wet weather.", "Remove infected plants and apply protective fungicides promptly." },
                    { 23, "Potato - healthy", "Potato___healthy", "No visible disease detected.", "Maintain good hilling, irrigation, and field scouting." },
                    { 24, "Raspberry - healthy", "Raspberry___healthy", "No visible disease detected.", "Maintain airflow, pruning, and regular monitoring." },
                    { 25, "Soybean - healthy", "Soybean___healthy", "No visible disease detected.", "Scout fields and maintain good crop rotation." },
                    { 26, "Squash - Powdery mildew", "Squash___Powdery_mildew", "Powdery mildew creates white powdery patches on squash leaves.", "Improve airflow and apply labeled fungicides." },
                    { 27, "Strawberry - Leaf scorch", "Strawberry___Leaf_scorch", "Leaf scorch causes purple-brown leaf spots and scorched leaf margins.", "Remove infected leaves and apply fungicides when appropriate." },
                    { 28, "Strawberry - healthy", "Strawberry___healthy", "No visible disease detected.", "Maintain clean beds and avoid wet foliage." },
                    { 29, "Tomato - Bacterial spot", "Tomato___Bacterial_spot", "Bacterial spot causes dark leaf and fruit lesions.", "Use disease-free seed, avoid splashing water, and apply copper-based controls." },
                    { 30, "Tomato - Early blight", "Tomato___Early_blight", "Early blight causes dark target-like leaf spots.", "Remove lower infected leaves, mulch, rotate crops, and use fungicides when needed." },
                    { 31, "Tomato - Late blight", "Tomato___Late_blight", "Late blight causes water-soaked lesions and rapid plant decline.", "Remove infected plants and apply protective fungicides quickly." },
                    { 32, "Tomato - Leaf mold", "Tomato___Leaf_Mold", "Leaf mold causes yellow leaf spots and fuzzy growth under leaves.", "Improve ventilation, reduce humidity, and apply fungicides." },
                    { 33, "Tomato - Septoria leaf spot", "Tomato___Septoria_leaf_spot", "Septoria leaf spot causes many small dark leaf spots.", "Remove infected leaves, mulch, rotate crops, and apply fungicides." },
                    { 34, "Tomato - Two-spotted spider mite", "Tomato___Spider_mites Two-spotted_spider_mite", "Spider mites cause stippling, yellowing, and webbing on leaves.", "Use miticides or biological control and reduce plant stress." },
                    { 35, "Tomato - Target spot", "Tomato___Target_Spot", "Target spot causes circular lesions on leaves and fruit.", "Improve airflow, remove infected debris, and use fungicides." },
                    { 36, "Tomato - Yellow leaf curl virus", "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Yellow leaf curl virus causes curled yellow leaves and stunted growth.", "Control whiteflies and remove infected plants." },
                    { 37, "Tomato - Tomato mosaic virus", "Tomato___Tomato_mosaic_virus", "Tomato mosaic virus causes mottled and distorted leaves.", "Remove infected plants and disinfect tools." },
                    { 38, "Tomato - healthy", "Tomato___healthy", "No visible disease detected.", "Maintain staking, watering at soil level, and regular scouting." }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Diseases_Label",
                table: "Diseases",
                column: "Label",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PasswordResetOtps_UserId",
                table: "PasswordResetOtps",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_PredictionRecords_DiseaseId",
                table: "PredictionRecords",
                column: "DiseaseId");

            migrationBuilder.CreateIndex(
                name: "IX_PredictionRecords_UploadedImageId",
                table: "PredictionRecords",
                column: "UploadedImageId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PredictionRecords_UserId",
                table: "PredictionRecords",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_UploadedImages_UserId",
                table: "UploadedImages",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_NormalizedEmail",
                table: "Users",
                column: "NormalizedEmail",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PasswordResetOtps");

            migrationBuilder.DropTable(
                name: "PredictionRecords");

            migrationBuilder.DropTable(
                name: "Diseases");

            migrationBuilder.DropTable(
                name: "UploadedImages");

            migrationBuilder.DropTable(
                name: "Users");
        }
    }
}
