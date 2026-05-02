import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import keras
import tensorflow as tf
import tf2onnx


def export_model(source: Path, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    model = keras.models.load_model(source)
    input_signature = [tf.TensorSpec([None, 150, 150, 3], tf.float32, name="input")]
    try:
        tf2onnx.convert.from_keras(
            model,
            input_signature=input_signature,
            opset=13,
            output_path=str(target),
        )
    except KeyError:
        saved_model_dir = Path(tempfile.mkdtemp(prefix="crop-disease-saved-model-"))
        try:
            model.export(saved_model_dir)
            subprocess.run(
                [
                    sys.executable,
                    "-m",
                    "tf2onnx.convert",
                    "--saved-model",
                    str(saved_model_dir),
                    "--opset",
                    "13",
                    "--output",
                    str(target),
                ],
                check=True,
            )
        finally:
            shutil.rmtree(saved_model_dir, ignore_errors=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Export the trained Keras crop disease model to ONNX.")
    parser.add_argument(
        "--source",
        type=Path,
        default=Path("../crop_disease_detection/models/crop_disease_model.h5"),
        help="Path to the trained Keras .h5 model.",
    )
    parser.add_argument(
        "--target",
        type=Path,
        default=Path("Models/crop_disease_model.onnx"),
        help="Path where the ONNX model should be written.",
    )
    args = parser.parse_args()
    export_model(args.source.resolve(), args.target.resolve())
