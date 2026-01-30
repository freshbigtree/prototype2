import { Suspense } from 'react';
import SprintReviewClient from '../../components/SprintReviewClient';

export default function SprintReviewPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SprintReviewClient />
    </Suspense>
  );
}
