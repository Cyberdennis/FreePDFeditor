package com.cyberdennis.freepdfeditor;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Rect;
import android.graphics.pdf.PdfDocument;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class MainActivity extends Activity {
    private static final int PICK_PDF_REQUEST = 1001;
    private static final int CREATE_PDF_REQUEST = 1002;

    private ParcelFileDescriptor fileDescriptor;
    private PdfRenderer renderer;
    private int pageIndex = 0;
    private PdfPageView pageView;
    private TextView statusText;
    private Button previousButton;
    private Button nextButton;
    private boolean drawMode = false;
    private final Map<Integer, List<Annotation>> annotationsByPage = new HashMap<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        buildInterface();
    }

    private void buildInterface() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(246, 247, 249));

        LinearLayout toolbar = new LinearLayout(this);
        toolbar.setOrientation(LinearLayout.HORIZONTAL);
        toolbar.setGravity(Gravity.CENTER_VERTICAL);
        toolbar.setPadding(16, 16, 16, 16);
        toolbar.setBackgroundColor(Color.WHITE);

        Button openButton = makeButton("Open PDF");
        openButton.setOnClickListener(view -> openPdfPicker());
        toolbar.addView(openButton);

        previousButton = makeButton("Previous");
        previousButton.setOnClickListener(view -> movePage(-1));
        toolbar.addView(previousButton);

        nextButton = makeButton("Next");
        nextButton.setOnClickListener(view -> movePage(1));
        toolbar.addView(nextButton);

        Button textButton = makeButton("Add Text");
        textButton.setOnClickListener(view -> askForText());
        toolbar.addView(textButton);

        Button drawButton = makeButton("Draw");
        drawButton.setOnClickListener(view -> {
            drawMode = !drawMode;
            drawButton.setText(drawMode ? "Drawing On" : "Draw");
        });
        toolbar.addView(drawButton);

        Button clearButton = makeButton("Clear");
        clearButton.setOnClickListener(view -> {
            annotationsByPage.remove(pageIndex);
            pageView.invalidate();
        });
        toolbar.addView(clearButton);

        Button exportButton = makeButton("Export");
        exportButton.setOnClickListener(view -> openExportPicker());
        toolbar.addView(exportButton);

        statusText = new TextView(this);
        statusText.setText("Open a PDF to begin");
        statusText.setTextColor(Color.rgb(75, 85, 99));
        statusText.setPadding(18, 10, 18, 10);

        pageView = new PdfPageView(this);
        FrameLayout pageFrame = new FrameLayout(this);
        pageFrame.setPadding(20, 20, 20, 20);
        pageFrame.addView(pageView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.WRAP_CONTENT
        ));

        ScrollView scrollView = new ScrollView(this);
        scrollView.addView(pageFrame);

        root.addView(toolbar);
        root.addView(statusText);
        root.addView(scrollView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                0,
                1
        ));

        setContentView(root);
        updateButtons();
    }

    private Button makeButton(String label) {
        Button button = new Button(this);
        button.setText(label);
        button.setAllCaps(false);
        button.setTextSize(13);
        button.setMinHeight(44);
        return button;
    }

    private void openPdfPicker() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/pdf");
        startActivityForResult(intent, PICK_PDF_REQUEST);
    }

    private void openExportPicker() {
        if (renderer == null) {
            toast("Open a PDF first");
            return;
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/pdf");
        intent.putExtra(Intent.EXTRA_TITLE, "freepdfeditor-export.pdf");
        startActivityForResult(intent, CREATE_PDF_REQUEST);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            return;
        }

        if (requestCode == PICK_PDF_REQUEST) {
            loadPdf(data.getData());
        }

        if (requestCode == CREATE_PDF_REQUEST) {
            exportPdf(data.getData());
        }
    }

    private void loadPdf(Uri uri) {
        try {
            closeRenderer();
            fileDescriptor = getContentResolver().openFileDescriptor(uri, "r");
            if (fileDescriptor == null) {
                toast("Could not open PDF");
                return;
            }
            renderer = new PdfRenderer(fileDescriptor);
            pageIndex = 0;
            annotationsByPage.clear();
            renderPage();
        } catch (IOException error) {
            toast("PDF failed to open");
        }
    }

    private void renderPage() {
        if (renderer == null) {
            return;
        }

        try (PdfRenderer.Page page = renderer.openPage(pageIndex)) {
            int scale = 2;
            Bitmap bitmap = Bitmap.createBitmap(
                    page.getWidth() * scale,
                    page.getHeight() * scale,
                    Bitmap.Config.ARGB_8888
            );
            bitmap.eraseColor(Color.WHITE);
            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            pageView.setBitmap(bitmap);
            statusText.setText("Page " + (pageIndex + 1) + " of " + renderer.getPageCount());
            updateButtons();
        }
    }

    private void movePage(int direction) {
        if (renderer == null) {
            return;
        }
        int nextIndex = pageIndex + direction;
        if (nextIndex < 0 || nextIndex >= renderer.getPageCount()) {
            return;
        }
        pageIndex = nextIndex;
        renderPage();
    }

    private void askForText() {
        if (renderer == null) {
            toast("Open a PDF first");
            return;
        }

        EditText input = new EditText(this);
        input.setHint("Text to add");

        new AlertDialog.Builder(this)
                .setTitle("Add text")
                .setView(input)
                .setPositiveButton("Add", (dialog, which) -> {
                    String text = input.getText().toString().trim();
                    if (text.isEmpty()) {
                        return;
                    }
                    addAnnotation(new TextAnnotation(text, pageView.getBitmapWidth() * 0.12f, pageView.getBitmapHeight() * 0.18f));
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void addAnnotation(Annotation annotation) {
        List<Annotation> pageAnnotations = annotationsByPage.get(pageIndex);
        if (pageAnnotations == null) {
            pageAnnotations = new ArrayList<>();
            annotationsByPage.put(pageIndex, pageAnnotations);
        }
        pageAnnotations.add(annotation);
        pageView.invalidate();
    }

    private List<Annotation> getCurrentAnnotations() {
        List<Annotation> annotations = annotationsByPage.get(pageIndex);
        return annotations == null ? new ArrayList<>() : annotations;
    }

    private void exportPdf(Uri outputUri) {
        if (renderer == null) {
            toast("Open a PDF first");
            return;
        }

        PdfDocument output = new PdfDocument();
        try {
            for (int index = 0; index < renderer.getPageCount(); index++) {
                try (PdfRenderer.Page page = renderer.openPage(index)) {
                    int width = page.getWidth() * 2;
                    int height = page.getHeight() * 2;
                    Bitmap bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
                    bitmap.eraseColor(Color.WHITE);
                    page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT);

                    PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(width, height, index + 1).create();
                    PdfDocument.Page outputPage = output.startPage(info);
                    Canvas canvas = outputPage.getCanvas();
                    canvas.drawBitmap(bitmap, null, new Rect(0, 0, width, height), null);

                    List<Annotation> annotations = annotationsByPage.get(index);
                    if (annotations != null) {
                        for (Annotation annotation : annotations) {
                            annotation.draw(canvas);
                        }
                    }
                    output.finishPage(outputPage);
                    bitmap.recycle();
                }
            }

            try (FileOutputStream stream = (FileOutputStream) getContentResolver().openOutputStream(outputUri)) {
                if (stream != null) {
                    output.writeTo(stream);
                    toast("PDF exported");
                }
            }
        } catch (Exception error) {
            toast("Export failed");
        } finally {
            output.close();
        }
    }

    private void updateButtons() {
        boolean hasPdf = renderer != null;
        previousButton.setEnabled(hasPdf && pageIndex > 0);
        nextButton.setEnabled(hasPdf && pageIndex < renderer.getPageCount() - 1);
    }

    private void closeRenderer() {
        try {
            if (renderer != null) {
                renderer.close();
            }
            if (fileDescriptor != null) {
                fileDescriptor.close();
            }
        } catch (IOException ignored) {
            // Nothing useful to show the user here.
        }
        renderer = null;
        fileDescriptor = null;
    }

    @Override
    protected void onDestroy() {
        closeRenderer();
        super.onDestroy();
    }

    private void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    private abstract static class Annotation {
        abstract void draw(Canvas canvas);
    }

    private static class TextAnnotation extends Annotation {
        private final String text;
        private final float x;
        private final float y;
        private final Paint paint;

        TextAnnotation(String text, float x, float y) {
            this.text = text;
            this.x = x;
            this.y = y;
            paint = new Paint(Paint.ANTI_ALIAS_FLAG);
            paint.setColor(Color.rgb(37, 99, 235));
            paint.setTextSize(42f);
            paint.setFakeBoldText(true);
        }

        @Override
        void draw(Canvas canvas) {
            canvas.drawText(text, x, y, paint);
        }
    }

    private static class DrawAnnotation extends Annotation {
        private final Path path;
        private final Paint paint;

        DrawAnnotation(Path path) {
            this.path = path;
            paint = new Paint(Paint.ANTI_ALIAS_FLAG);
            paint.setColor(Color.rgb(17, 24, 39));
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(8f);
            paint.setStrokeCap(Paint.Cap.ROUND);
            paint.setStrokeJoin(Paint.Join.ROUND);
        }

        @Override
        void draw(Canvas canvas) {
            canvas.drawPath(path, paint);
        }
    }

    private class PdfPageView extends View {
        private Bitmap bitmap;
        private Path activePath;

        PdfPageView(Activity activity) {
            super(activity);
            setBackgroundColor(Color.WHITE);
        }

        void setBitmap(Bitmap bitmap) {
            this.bitmap = bitmap;
            requestLayout();
            invalidate();
        }

        int getBitmapWidth() {
            return bitmap == null ? 1 : bitmap.getWidth();
        }

        int getBitmapHeight() {
            return bitmap == null ? 1 : bitmap.getHeight();
        }

        @Override
        protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
            int availableWidth = MeasureSpec.getSize(widthMeasureSpec);
            if (bitmap == null) {
                setMeasuredDimension(availableWidth, 900);
                return;
            }
            float ratio = (float) bitmap.getHeight() / (float) bitmap.getWidth();
            setMeasuredDimension(availableWidth, Math.round(availableWidth * ratio));
        }

        @Override
        protected void onDraw(Canvas canvas) {
            super.onDraw(canvas);
            if (bitmap == null) {
                drawEmpty(canvas);
                return;
            }

            canvas.save();
            float scaleX = (float) getWidth() / (float) bitmap.getWidth();
            float scaleY = (float) getHeight() / (float) bitmap.getHeight();
            canvas.scale(scaleX, scaleY);
            canvas.drawBitmap(bitmap, 0, 0, null);
            for (Annotation annotation : getCurrentAnnotations()) {
                annotation.draw(canvas);
            }
            if (activePath != null) {
                new DrawAnnotation(activePath).draw(canvas);
            }
            canvas.restore();
        }

        private void drawEmpty(Canvas canvas) {
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
            paint.setColor(Color.rgb(107, 114, 128));
            paint.setTextSize(36f);
            paint.setTextAlign(Paint.Align.CENTER);
            canvas.drawText("Open a PDF to begin", getWidth() / 2f, getHeight() / 2f, paint);
        }

        @Override
        public boolean onTouchEvent(MotionEvent event) {
            if (!drawMode || bitmap == null) {
                return true;
            }

            float scaleX = (float) bitmap.getWidth() / (float) getWidth();
            float scaleY = (float) bitmap.getHeight() / (float) getHeight();
            float x = event.getX() * scaleX;
            float y = event.getY() * scaleY;

            if (event.getAction() == MotionEvent.ACTION_DOWN) {
                activePath = new Path();
                activePath.moveTo(x, y);
                invalidate();
                return true;
            }

            if (event.getAction() == MotionEvent.ACTION_MOVE && activePath != null) {
                activePath.lineTo(x, y);
                invalidate();
                return true;
            }

            if (event.getAction() == MotionEvent.ACTION_UP && activePath != null) {
                addAnnotation(new DrawAnnotation(new Path(activePath)));
                activePath = null;
                invalidate();
                return true;
            }

            return true;
        }
    }
}
