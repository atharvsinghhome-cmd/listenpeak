// tests/components/ImageUpload.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ImageUpload, SingleImageUpload } from '@/components/upload/ImageUpload';

describe('ImageUpload', () => {
  const defaultProps = {
    maxFiles: 3,
    maxSizeMB: 5,
    bucket: 'diary-images' as const,
  };

  it('renders upload drop zone', () => {
    render(<ImageUpload {...defaultProps} />);
    expect(screen.getByText(/drag & drop or click to upload/i)).toBeInTheDocument();
    expect(screen.getByTestId('icon-upload')).toBeInTheDocument();
  });

  it('shows file preview after adding file', async () => {
    render(<ImageUpload {...defaultProps} />);
    
    const file = new File(['test content'], 'test.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByText('test.jpg')).toBeInTheDocument();
    });
  });

  it('shows error for invalid file type', async () => {
    render(<ImageUpload {...defaultProps} acceptedTypes={['image/jpeg']} />);
    
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    // Should not show the file since it's invalid
    await waitFor(() => {
      expect(screen.queryByText('test.txt')).not.toBeInTheDocument();
    });
  });

  it('shows error for oversized file', async () => {
    render(<ImageUpload {...defaultProps} maxSizeMB={1} />);
    
    // Create a file larger than 1MB
    const largeContent = 'x'.repeat(2 * 1024 * 1024);
    const file = new File([largeContent], 'large.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.queryByText('large.jpg')).not.toBeInTheDocument();
    });
  });

  it('respects maxFiles limit', async () => {
    render(<ImageUpload {...defaultProps} maxFiles={2} />);
    
    const file1 = new File(['a'], 'a.jpg', { type: 'image/jpeg' });
    const file2 = new File(['b'], 'b.jpg', { type: 'image/jpeg' });
    const file3 = new File(['c'], 'c.jpg', { type: 'image/jpeg' });
    
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file1, file2, file3] } });
    
    await waitFor(() => {
      expect(screen.getByText('a.jpg')).toBeInTheDocument();
      expect(screen.getByText('b.jpg')).toBeInTheDocument();
      expect(screen.queryByText('c.jpg')).not.toBeInTheDocument();
    });
  });

  it('removes file when trash button clicked', async () => {
    render(<ImageUpload {...defaultProps} />);
    
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByText('test.jpg')).toBeInTheDocument();
    });
    
    const removeButton = screen.getByLabelText(/remove file/i);
    fireEvent.click(removeButton);
    
    await waitFor(() => {
      expect(screen.queryByText('test.jpg')).not.toBeInTheDocument();
    });
  });

  it('disables upload when disabled prop is true', () => {
    render(<ImageUpload {...defaultProps} disabled />);
    expect(screen.getByLabelText(/upload/i)).toBeDisabled();
  });
});

describe('SingleImageUpload', () => {
  it('renders with label', () => {
    render(<SingleImageUpload label="Avatar" />);
    expect(screen.getByText('Avatar')).toBeInTheDocument();
  });

  it('shows preview after file selection', async () => {
    render(<SingleImageUpload />);
    
    const file = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByAltText('Preview')).toBeInTheDocument();
    });
  });

  it('calls onChange with uploaded URL', async () => {
    const onChange = vi.fn();
    render(<SingleImageUpload onChange={onChange} />);
    
    const file = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(onChange).toHaveBeenCalled();
    });
  });

  it('removes image when X button clicked', async () => {
    render(<SingleImageUpload />);
    
    const file = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText(/upload/i) as HTMLInputElement;
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByAltText('Preview')).toBeInTheDocument();
    });
    
    const removeButton = screen.getByLabelText(/remove image/i);
    fireEvent.click(removeButton);
    
    await waitFor(() => {
      expect(screen.queryByAltText('Preview')).not.toBeInTheDocument();
    });
  });
});