package org.example.lab6_1;

import javafx.scene.image.Image;
import javafx.scene.image.PixelReader;
import javafx.scene.image.PixelWriter;
import javafx.scene.image.WritableImage;
import javafx.scene.paint.Color;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

public class ImageProcessor {
    private static final ExecutorService executor = Executors.newFixedThreadPool(4);

    public static Image scaleImage(Image original, int newWidth, int newHeight) {
        javafx.scene.image.ImageView view = new javafx.scene.image.ImageView(original);
        view.setFitWidth(newWidth);
        view.setFitHeight(newHeight);
        view.setPreserveRatio(false);
        return view.snapshot(null, null);
    }

    public static Image rotateRight(Image original) {
        return rotate(original, 90);
    }

    public static Image rotateLeft(Image original) {
        return rotate(original, -90);
    }

    private static Image rotate(Image original, int angle) {
        javafx.scene.image.ImageView view = new javafx.scene.image.ImageView(original);
        view.setRotate(angle);
        return view.snapshot(null, null);
    }

    public static Image applyNegative(Image original) throws InterruptedException, ExecutionException {
        return processParallel(original, color -> new Color(1.0 - color.getRed(), 1.0 - color.getGreen(), 1.0 - color.getBlue(), color.getOpacity()));
    }

    public static Image applyThreshold(Image original, int thresholdRaw) throws InterruptedException, ExecutionException {
        double threshold = thresholdRaw / 255.0;
        return processParallel(original, color -> {
            double luminance = 0.2126 * color.getRed() + 0.7152 * color.getGreen() + 0.0722 * color.getBlue();
            return luminance >= threshold ? Color.WHITE : Color.BLACK;
        });
    }

    public static Image applyContour(Image original) throws InterruptedException, ExecutionException {
        int width = (int) original.getWidth();
        int height = (int) original.getHeight();
        WritableImage result = new WritableImage(width, height);
        PixelReader reader = original.getPixelReader();
        PixelWriter writer = result.getPixelWriter();

        List<Callable<Void>> tasks = new ArrayList<>();
        int rowsPerTask = height / 4;

        for (int i = 0; i < 4; i++) {
            final int startY = i * rowsPerTask;
            final int endY = (i == 3) ? height : startY + rowsPerTask;

            tasks.add(() -> {
                for (int y = startY; y < endY; y++) {
                    for (int x = 0; x < width; x++) {
                        if (x == 0 || x == width - 1 || y == 0 || y == height - 1) {
                            writer.setColor(x, y, Color.BLACK);
                            continue;
                        }
                        Color current = reader.getColor(x, y);
                        Color right = reader.getColor(x + 1, y);
                        Color bottom = reader.getColor(x, y + 1);

                        double diff1 = Math.abs(current.getBrightness() - right.getBrightness());
                        double diff2 = Math.abs(current.getBrightness() - bottom.getBrightness());

                        if (diff1 > 0.1 || diff2 > 0.1) {
                            writer.setColor(x, y, Color.WHITE);
                        } else {
                            writer.setColor(x, y, Color.BLACK);
                        }
                    }
                }
                return null;
            });
        }

        List<Future<Void>> futures = executor.invokeAll(tasks);
        for (Future<Void> f : futures) f.get(); // Czekamy na zakończenie

        return result;
    }

    private static Image processParallel(Image original, ColorProcessor processor) throws InterruptedException, ExecutionException {
        int width = (int) original.getWidth();
        int height = (int) original.getHeight();
        WritableImage result = new WritableImage(width, height);
        PixelReader reader = original.getPixelReader();
        PixelWriter writer = result.getPixelWriter();

        List<Callable<Void>> tasks = new ArrayList<>();
        int rowsPerTask = height / 4;

        for (int i = 0; i < 4; i++) {
            final int startY = i * rowsPerTask;
            final int endY = (i == 3) ? height : startY + rowsPerTask;

            tasks.add(() -> {
                for (int y = startY; y < endY; y++) {
                    for (int x = 0; x < width; x++) {
                        Color originalColor = reader.getColor(x, y);
                        writer.setColor(x, y, processor.process(originalColor));
                    }
                }
                return null;
            });
        }

        List<Future<Void>> futures = executor.invokeAll(tasks);
        for (Future<Void> f : futures) f.get();

        return result;
    }

    @FunctionalInterface
    private interface ColorProcessor {
        Color process(Color c);
    }

    public static void shutdown() {
        executor.shutdown();
    }
}