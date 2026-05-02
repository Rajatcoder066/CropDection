using CropDisease.Api.Models;

namespace CropDisease.Api.Data;

public static class DiseaseSeed
{
    public static readonly Disease[] All =
    [
        Create(1, "Apple___Apple_scab", "Apple - Apple scab", "Apple scab is a fungal disease that causes dark, scaly lesions on leaves and fruit.", "Apply fungicides, remove infected leaves and fruit, and improve orchard sanitation."),
        Create(2, "Apple___Black_rot", "Apple - Black rot", "Black rot is a fungal disease that can cause fruit rot and leaf lesions.", "Prune infected branches, remove mummified fruit, and apply recommended fungicides."),
        Create(3, "Apple___Cedar_apple_rust", "Apple - Cedar apple rust", "Cedar apple rust causes orange spots on leaves and can reduce fruit quality.", "Remove nearby cedar hosts where practical and use preventive fungicide programs."),
        Create(4, "Apple___healthy", "Apple - healthy", "No visible disease detected.", "Maintain regular watering, pruning, nutrition, and monitoring."),
        Create(5, "Blueberry___healthy", "Blueberry - healthy", "No visible disease detected.", "Maintain acidic soil, proper watering, and routine monitoring."),
        Create(6, "Cherry_(including_sour)___Powdery_mildew", "Cherry - Powdery mildew", "Powdery mildew creates white powdery growth on leaves.", "Improve air circulation and apply appropriate fungicides."),
        Create(7, "Cherry_(including_sour)___healthy", "Cherry - healthy", "No visible disease detected.", "Maintain proper pruning, sanitation, and monitoring."),
        Create(8, "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot", "Corn - Cercospora leaf spot", "Cercospora leaf spot causes rectangular gray or tan lesions on corn leaves.", "Rotate crops, use resistant hybrids, and apply fungicides when needed."),
        Create(9, "Corn_(maize)___Common_rust_", "Corn - Common rust", "Common rust produces reddish-brown pustules on corn leaves.", "Use resistant varieties and fungicides when disease pressure is high."),
        Create(10, "Corn_(maize)___Northern_Leaf_Blight", "Corn - Northern leaf blight", "Northern leaf blight causes long cigar-shaped lesions on corn leaves.", "Use resistant hybrids, rotate crops, manage residue, and apply fungicides if severe."),
        Create(11, "Corn_(maize)___healthy", "Corn - healthy", "No visible disease detected.", "Maintain balanced fertility and regular field scouting."),
        Create(12, "Grape___Black_rot", "Grape - Black rot", "Black rot affects grape leaves, stems, and fruit with brown lesions and fruit shrivel.", "Remove infected material and apply preventive fungicides."),
        Create(13, "Grape___Esca_(Black_Measles)", "Grape - Esca", "Esca causes leaf striping, berry spotting, and internal wood decay.", "Prune infected wood and follow vineyard sanitation practices."),
        Create(14, "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)", "Grape - Leaf blight", "Leaf blight causes spots and blighting on grape leaves.", "Remove infected leaves and apply suitable fungicides."),
        Create(15, "Grape___healthy", "Grape - healthy", "No visible disease detected.", "Maintain canopy airflow and regular vineyard scouting."),
        Create(16, "Orange___Haunglongbing_(Citrus_greening)", "Orange - Citrus greening", "Huanglongbing is a serious bacterial citrus disease that causes yellowing and decline.", "Remove infected trees and control psyllid insects."),
        Create(17, "Peach___Bacterial_spot", "Peach - Bacterial spot", "Bacterial spot causes leaf, twig, and fruit spotting.", "Use resistant varieties, remove infected material, and apply copper-based controls carefully."),
        Create(18, "Peach___healthy", "Peach - healthy", "No visible disease detected.", "Maintain pruning, nutrition, and pest monitoring."),
        Create(19, "Pepper,_bell___Bacterial_spot", "Bell pepper - Bacterial spot", "Bacterial spot causes water-soaked leaf and fruit lesions.", "Use disease-free seed, avoid overhead irrigation, and apply labeled bactericides."),
        Create(20, "Pepper,_bell___healthy", "Bell pepper - healthy", "No visible disease detected.", "Maintain balanced watering, spacing, and field sanitation."),
        Create(21, "Potato___Early_blight", "Potato - Early blight", "Early blight causes dark concentric spots on older leaves.", "Rotate crops, remove infected debris, and apply fungicides when needed."),
        Create(22, "Potato___Late_blight", "Potato - Late blight", "Late blight causes water-soaked lesions and can spread rapidly in cool, wet weather.", "Remove infected plants and apply protective fungicides promptly."),
        Create(23, "Potato___healthy", "Potato - healthy", "No visible disease detected.", "Maintain good hilling, irrigation, and field scouting."),
        Create(24, "Raspberry___healthy", "Raspberry - healthy", "No visible disease detected.", "Maintain airflow, pruning, and regular monitoring."),
        Create(25, "Soybean___healthy", "Soybean - healthy", "No visible disease detected.", "Scout fields and maintain good crop rotation."),
        Create(26, "Squash___Powdery_mildew", "Squash - Powdery mildew", "Powdery mildew creates white powdery patches on squash leaves.", "Improve airflow and apply labeled fungicides."),
        Create(27, "Strawberry___Leaf_scorch", "Strawberry - Leaf scorch", "Leaf scorch causes purple-brown leaf spots and scorched leaf margins.", "Remove infected leaves and apply fungicides when appropriate."),
        Create(28, "Strawberry___healthy", "Strawberry - healthy", "No visible disease detected.", "Maintain clean beds and avoid wet foliage."),
        Create(29, "Tomato___Bacterial_spot", "Tomato - Bacterial spot", "Bacterial spot causes dark leaf and fruit lesions.", "Use disease-free seed, avoid splashing water, and apply copper-based controls."),
        Create(30, "Tomato___Early_blight", "Tomato - Early blight", "Early blight causes dark target-like leaf spots.", "Remove lower infected leaves, mulch, rotate crops, and use fungicides when needed."),
        Create(31, "Tomato___Late_blight", "Tomato - Late blight", "Late blight causes water-soaked lesions and rapid plant decline.", "Remove infected plants and apply protective fungicides quickly."),
        Create(32, "Tomato___Leaf_Mold", "Tomato - Leaf mold", "Leaf mold causes yellow leaf spots and fuzzy growth under leaves.", "Improve ventilation, reduce humidity, and apply fungicides."),
        Create(33, "Tomato___Septoria_leaf_spot", "Tomato - Septoria leaf spot", "Septoria leaf spot causes many small dark leaf spots.", "Remove infected leaves, mulch, rotate crops, and apply fungicides."),
        Create(34, "Tomato___Spider_mites Two-spotted_spider_mite", "Tomato - Two-spotted spider mite", "Spider mites cause stippling, yellowing, and webbing on leaves.", "Use miticides or biological control and reduce plant stress."),
        Create(35, "Tomato___Target_Spot", "Tomato - Target spot", "Target spot causes circular lesions on leaves and fruit.", "Improve airflow, remove infected debris, and use fungicides."),
        Create(36, "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato - Yellow leaf curl virus", "Yellow leaf curl virus causes curled yellow leaves and stunted growth.", "Control whiteflies and remove infected plants."),
        Create(37, "Tomato___Tomato_mosaic_virus", "Tomato - Tomato mosaic virus", "Tomato mosaic virus causes mottled and distorted leaves.", "Remove infected plants and disinfect tools."),
        Create(38, "Tomato___healthy", "Tomato - healthy", "No visible disease detected.", "Maintain staking, watering at soil level, and regular scouting.")
    ];

    private static Disease Create(int id, string label, string displayName, string overview, string solution) =>
        new()
        {
            Id = id,
            Label = label,
            DisplayName = displayName,
            Overview = overview,
            Solution = solution
        };
}
