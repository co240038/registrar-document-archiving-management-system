import ImageEditor from '@/components/ImageEditor'

interface ImageEditorModalProps {
  capturedImage: string
  onSave: (editedImageData: string) => void
  onCancel: () => void
  imageIndex?: number
  imageCount?: number
  onNavigate?: (targetIndex: number) => void
}

function ImageEditorModal({ capturedImage, onSave, onCancel, imageIndex, imageCount, onNavigate }: ImageEditorModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black">
      <ImageEditor
        imageData={capturedImage}
        onSave={onSave}
        onCancel={onCancel}
        imageIndex={imageIndex}
        imageCount={imageCount}
        onNavigate={onNavigate}
      />
    </div>
  )
}

export default ImageEditorModal
