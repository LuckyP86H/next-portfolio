'use client';

import Button from '@components/ui/Button';
import { codeOf, projectById } from '@content/projects';
import { demoOf } from '@lib/github';
import { useRepos } from '@lib/useRepos';

/** The way out of a project's page: to the thing itself where there is one, and to its code. */
export function ProjectLinks({ id }: { id: string }) {
  const project = projectById(id);
  const demo = demoOf(project, useRepos());
  return (
    <>
      {demo && <Button href={demo}>Live demo</Button>}
      <Button href={codeOf(project)} variant={demo ? 'quiet' : 'primary'}>
        Code
      </Button>
    </>
  );
}
