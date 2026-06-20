import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { Card } from './Card';

describe('Card Component', () => {
  test('renders children content correctly', () => {
    render(
      <Card>
        <div data-testid="test-content">Card Content</div>
      </Card>
    );

    expect(screen.getByTestId('test-content')).toBeDefined();
    expect(screen.getByText('Card Content')).toBeDefined();
  });

  test('renders title when provided', () => {
    render(
      <Card title="Threat Assessment">
        <div>Content</div>
      </Card>
    );

    expect(screen.getByText('Threat Assessment')).toBeDefined();
  });
});
