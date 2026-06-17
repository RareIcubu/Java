module org.example.lab6_1 {
    requires javafx.controls;
    requires javafx.fxml;
    requires java.desktop;
    requires javafx.swing;


    opens org.example.lab6_1 to javafx.fxml;
    exports org.example.lab6_1;
}