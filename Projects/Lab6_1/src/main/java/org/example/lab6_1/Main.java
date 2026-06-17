package org.example.lab6_1;

import javafx.animation.PauseTransition;
import javafx.application.Application;
import javafx.embed.swing.SwingFXUtils;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Scene;
import javafx.scene.control.*;
        import javafx.scene.image.Image;
import javafx.scene.image.ImageView;
import javafx.scene.layout.*;
        import javafx.scene.text.Font;
import javafx.scene.text.Text;
import javafx.stage.FileChooser;
import javafx.stage.Modality;
import javafx.stage.Stage;
import javafx.util.Duration;

import javax.imageio.ImageIO;
import java.io.File;
import java.io.IOException;

public class Main extends Application {

    private Image originalImage;
    private Image currentImage;

    private ImageView originalView;
    private ImageView currentView;

    private Button btnSave;
    private Button btnScale;
    private Button btnRotateLeft;
    private Button btnRotateRight;
    private ComboBox<String> operationComboBox;
    private Button btnExecute;

    public static void main(String[] args) {
        AppLogger.info("Uruchomienie aplikacji.");
        launch(args);
    }

    @Override
    public void start(Stage primaryStage) {
        primaryStage.setTitle("PWr - Przetwarzanie Obrazów");

        // UI Components
        Text welcomeText = new Text("Witaj w aplikacji do przetwarzania obrazów!");
        welcomeText.setFont(new Font(20));

        Button btnLoad = new Button("Wczytaj obraz (.jpg)");
        btnSave = new Button("Zapisz obraz");
        btnSave.setDisable(true);

        btnScale = new Button("Skaluj");
        btnScale.setDisable(true);
        btnRotateLeft = new Button("Obróć 90 L");
        btnRotateLeft.setDisable(true);
        btnRotateRight = new Button("Obróć 90 P");
        btnRotateRight.setDisable(true);

        operationComboBox = new ComboBox<>();
        operationComboBox.getItems().addAll("Negatyw", "Progowanie", "Konturowanie");
        operationComboBox.setPromptText("Wybierz operację...");

        btnExecute = new Button("Wykonaj");
        btnExecute.setDisable(true);

        originalView = new ImageView();
        originalView.setFitWidth(600);
        originalView.setPreserveRatio(true);

        currentView = new ImageView();
        currentView.setFitWidth(600);
        currentView.setPreserveRatio(true);

        // Layouts
        HBox topControls = new HBox(10, btnLoad, btnSave, btnScale, btnRotateLeft, btnRotateRight, operationComboBox, btnExecute);
        topControls.setAlignment(Pos.CENTER);
        topControls.setPadding(new Insets(10));

        VBox imageBoxLeft = new VBox(5, new Label("Oryginał:"), originalView);
        VBox imageBoxRight = new VBox(5, new Label("Po zmianach:"), currentView);
        HBox imagesLayout = new HBox(20, imageBoxLeft, imageBoxRight);
        imagesLayout.setAlignment(Pos.CENTER);

        VBox footer = new VBox(new Label("Autor: Jakub Jasiński"));
        footer.setAlignment(Pos.CENTER);
        footer.setPadding(new Insets(10));

        BorderPane root = new BorderPane();
        VBox header = new VBox(10, welcomeText, topControls);
        header.setAlignment(Pos.CENTER);
        header.setPadding(new Insets(20));

        root.setTop(header);
        root.setCenter(imagesLayout);
        root.setBottom(footer);

        // Actions
        btnLoad.setOnAction(e -> loadFile(primaryStage));
        btnSave.setOnAction(e -> saveFile(primaryStage));
        btnScale.setOnAction(e -> showScaleModal(primaryStage));
        btnRotateLeft.setOnAction(e -> {
            if (currentImage != null) {
                currentImage = ImageProcessor.rotateLeft(currentImage);
                currentView.setImage(currentImage);
                AppLogger.info("Obrócono obraz w lewo.");
            }
        });
        btnRotateRight.setOnAction(e -> {
            if (currentImage != null) {
                currentImage = ImageProcessor.rotateRight(currentImage);
                currentView.setImage(currentImage);
                AppLogger.info("Obrócono obraz w prawo.");
            }
        });

        btnExecute.setOnAction(e -> executeOperation(primaryStage));

        Scene scene = new Scene(root, 900, 600);
        primaryStage.setScene(scene);
        primaryStage.setOnCloseRequest(e -> {
            AppLogger.info("Zamknięcie aplikacji.");
            ImageProcessor.shutdown();
        });
        primaryStage.show();
    }

    private void loadFile(Stage stage) {
        FileChooser fileChooser = new FileChooser();
        fileChooser.getExtensionFilters().add(new FileChooser.ExtensionFilter("Obrazy JPG", "*.jpg", "*.jpeg"));
        File file = fileChooser.showOpenDialog(stage);

        if (file != null) {
            try {
                if (!file.getName().toLowerCase().endsWith(".jpg") && !file.getName().toLowerCase().endsWith(".jpeg")) {
                    showToast(stage, "Niedozwolony format pliku", true);
                    AppLogger.error("Próba wgrania nieprawidłowego formatu: " + file.getName());
                    return;
                }

                originalImage = new Image(file.toURI().toString());
                currentImage = originalImage;
                originalView.setImage(originalImage);
                currentView.setImage(currentImage);

                enableControls();
                showToast(stage, "Pomyślnie załadowano plik", false);
                AppLogger.info("Załadowano plik: " + file.getName());
            } catch (Exception ex) {
                showToast(stage, "Nie udało się załadować pliku", true);
                AppLogger.error("Błąd ładowania pliku: " + ex.getMessage());
            }
        }
    }

    private void saveFile(Stage owner) {
        if (originalImage == currentImage) {
            Alert alert = new Alert(Alert.AlertType.WARNING, "Na pliku nie zostały wykonane żadne operacje!");
            alert.showAndWait();
            return;
        }

        Stage modal = new Stage();
        modal.initModality(Modality.APPLICATION_MODAL);
        modal.initOwner(owner);
        modal.setTitle("Zapisz obraz");

        TextField nameField = new TextField();
        nameField.setPromptText("Nazwa pliku (3-100 znaków)");
        Label errorLabel = new Label();
        errorLabel.setTextFill(javafx.scene.paint.Color.RED);

        Button btnZapisz = new Button("Zapisz");
        Button btnAnuluj = new Button("Anuluj");

        btnAnuluj.setOnAction(e -> modal.close());
        btnZapisz.setOnAction(e -> {
            String name = nameField.getText().trim();
            if (name.length() < 3 || name.length() > 100) {
                errorLabel.setText("Wpisz co najmniej 3 znaki (max 100).");
                return;
            }

            // Domyślny folder to domowy katalog, można też pobrać ścieżkę do Pictures
            String userHome = System.getProperty("user.home");
            File outFile = new File(userHome + "/Pictures/" + name + ".jpg");

            if (outFile.exists()) {
                showToast(owner, "Plik " + name + ".jpg już istnieje w systemie. Podaj inną nazwę pliku!", true);
                AppLogger.error("Próba nadpisania pliku: " + outFile.getAbsolutePath());
                return;
            }

            try {
                // Konwersja JavaFX Image do BufferedImage i zapis
                java.awt.image.BufferedImage bImage = SwingFXUtils.fromFXImage(currentImage, null);
                // Upewniamy się, że obraz nie ma kanału alfa (JPG tego nie wspiera)
                java.awt.image.BufferedImage rgbImage = new java.awt.image.BufferedImage(bImage.getWidth(), bImage.getHeight(), java.awt.image.BufferedImage.TYPE_INT_RGB);
                rgbImage.createGraphics().drawImage(bImage, 0, 0, null);

                ImageIO.write(rgbImage, "jpg", outFile);
                showToast(owner, "Zapisano obraz w pliku " + name + ".jpg", false);
                AppLogger.info("Zapisano plik: " + outFile.getAbsolutePath());
                modal.close();
            } catch (IOException ex) {
                showToast(owner, "Nie udało się zapisać pliku " + name + ".jpg", true);
                AppLogger.error("Błąd zapisu pliku: " + ex.getMessage());
            }
        });

        VBox layout = new VBox(10, new Label("Podaj nazwę pliku:"), nameField, errorLabel, new HBox(10, btnZapisz, btnAnuluj));
        layout.setPadding(new Insets(20));
        modal.setScene(new Scene(layout));
        modal.show();
    }

    private void showScaleModal(Stage owner) {
        Stage modal = new Stage();
        modal.initModality(Modality.APPLICATION_MODAL);
        modal.initOwner(owner);
        modal.setTitle("Skalowanie obrazu");

        TextField widthField = new TextField();
        widthField.setPromptText("Szerokość (0-3000)");
        TextField heightField = new TextField();
        heightField.setPromptText("Wysokość (0-3000)");

        Label errorLabel = new Label();
        errorLabel.setTextFill(javafx.scene.paint.Color.RED);

        Button btnZmien = new Button("Zmień rozmiar");
        Button btnAnuluj = new Button("Anuluj");
        Button btnReset = new Button("Przywróć oryginał");

        btnAnuluj.setOnAction(e -> modal.close());
        btnReset.setOnAction(e -> {
            currentImage = originalImage;
            currentView.setImage(currentImage);
            modal.close();
            AppLogger.info("Przywrócono oryginalne wymiary.");
        });

        btnZmien.setOnAction(e -> {
            try {
                if (widthField.getText().isEmpty() || heightField.getText().isEmpty()) {
                    errorLabel.setText("Pole jest wymagane.");
                    return;
                }
                int w = Integer.parseInt(widthField.getText());
                int h = Integer.parseInt(heightField.getText());
                if (w <= 0 || w > 3000 || h <= 0 || h > 3000) {
                    errorLabel.setText("Wartości muszą być z zakresu 1-3000.");
                    return;
                }

                currentImage = ImageProcessor.scaleImage(currentImage, w, h);
                currentView.setImage(currentImage);
                AppLogger.info(String.format("Przeskalowano obraz do %dx%d.", w, h));
                modal.close();
            } catch (NumberFormatException ex) {
                errorLabel.setText("Podaj prawidłowe liczby całkowite.");
            }
        });

        VBox layout = new VBox(10, new Label("Nowa szerokość:"), widthField, new Label("Nowa wysokość:"), heightField, errorLabel, new HBox(10, btnZmien, btnReset, btnAnuluj));
        layout.setPadding(new Insets(20));
        modal.setScene(new Scene(layout));
        modal.show();
    }

    private void executeOperation(Stage owner) {
        String selection = operationComboBox.getValue();
        if (selection == null) {
            showToast(owner, "Nie wybrano operacji do wykonania", true);
            AppLogger.error("Użytkownik nie wybrał operacji z listy.");
            return;
        }

        try {
            switch (selection) {
                case "Negatyw":
                    currentImage = ImageProcessor.applyNegative(currentImage);
                    showToast(owner, "Negatyw został wygenerowany pomyślnie!", false);
                    AppLogger.info("Wykonano negatyw.");
                    break;
                case "Progowanie":
                    showThresholdModal(owner);
                    break;
                case "Konturowanie":
                    currentImage = ImageProcessor.applyContour(currentImage);
                    showToast(owner, "Konturowanie zostało przeprowadzone pomyślnie!", false);
                    AppLogger.info("Wykonano konturowanie.");
                    break;
            }
            currentView.setImage(currentImage);
        } catch (Exception ex) {
            showToast(owner, "Nie udało się wykonać operacji.", true);
            AppLogger.error("Błąd podczas operacji " + selection + ": " + ex.getMessage());
        }
    }

    private void showThresholdModal(Stage owner) {
        Stage modal = new Stage();
        modal.initModality(Modality.APPLICATION_MODAL);
        modal.initOwner(owner);
        modal.setTitle("Progowanie");

        TextField thresholdField = new TextField();
        thresholdField.setPromptText("Próg (0-255)");

        Button btnWykonaj = new Button("Wykonaj progowanie");
        Button btnAnuluj = new Button("Anuluj");

        btnAnuluj.setOnAction(e -> modal.close());
        btnWykonaj.setOnAction(e -> {
            try {
                int threshold = Integer.parseInt(thresholdField.getText());
                if (threshold >= 0 && threshold <= 255) {
                    currentImage = ImageProcessor.applyThreshold(currentImage, threshold);
                    currentView.setImage(currentImage);
                    showToast(owner, "Progowanie zostało przeprowadzone pomyślnie!", false);
                    AppLogger.info("Wykonano progowanie z progiem " + threshold);
                    modal.close();
                }
            } catch (Exception ex) {
                showToast(owner, "Nie udało się wykonać progowania.", true);
                AppLogger.error("Błąd progowania: " + ex.getMessage());
            }
        });

        VBox layout = new VBox(10, new Label("Wartość progu:"), thresholdField, new HBox(10, btnWykonaj, btnAnuluj));
        layout.setPadding(new Insets(20));
        modal.setScene(new Scene(layout));
        modal.show();
    }

    private void enableControls() {
        btnSave.setDisable(false);
        btnScale.setDisable(false);
        btnRotateLeft.setDisable(false);
        btnRotateRight.setDisable(false);
        btnExecute.setDisable(false);
    }

    // Prosta implementacja Toasta w JavaFX
    private void showToast(Stage owner, String message, boolean isError) {
        Stage toast = new Stage();
        toast.initOwner(owner);
        toast.initStyle(javafx.stage.StageStyle.TRANSPARENT);

        Label label = new Label(message);
        label.setStyle("-fx-background-color: " + (isError ? "red" : "green") + "; -fx-text-fill: white; -fx-padding: 10px; -fx-background-radius: 5px;");

        Scene scene = new Scene(new StackPane(label));
        scene.setFill(javafx.scene.paint.Color.TRANSPARENT);
        toast.setScene(scene);

        // Ustawienie pozycji (na dole ekranu głównego)
        toast.setX(owner.getX() + owner.getWidth() / 2 - 150);
        toast.setY(owner.getY() + owner.getHeight() - 100);

        toast.show();

        PauseTransition delay = new PauseTransition(Duration.seconds(3));
        delay.setOnFinished(e -> toast.close());
        delay.play();
    }
}