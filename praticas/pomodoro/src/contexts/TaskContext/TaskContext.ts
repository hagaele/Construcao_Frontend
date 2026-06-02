import { createContext } from 'react';
import type { TaskActionModel } from './taskActions';
import type { TaskStateModel } from '../../models/TaskStateModel';

interface TaskContextType {
  state: TaskStateModel;
  dispatch: React.Dispatch<TaskActionModel>;
}

export const TaskContext = createContext<TaskContextType>({} as TaskContextType);
