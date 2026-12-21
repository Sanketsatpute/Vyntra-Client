import api from '../../../services/api';

export interface Label {
  _id: string;
  organizationId: string;
  createdBy: string;
  name: string;
  normalizedName: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLabelPayload {
  name: string;
  color: string;
}

export type UpdateLabelPayload = Partial<CreateLabelPayload>;

const getBaseUrl = (organizationId: string) =>
  `/organizations/${organizationId}/labels`;

export const labelService = {
  async getLabels(organizationId: string): Promise<Label[]> {
    const { data } = await api.get(getBaseUrl(organizationId));
    return data;
  },

  async createLabel(
    organizationId: string,
    payload: CreateLabelPayload,
  ): Promise<Label> {
    const { data } = await api.post(
      getBaseUrl(organizationId),
      payload,
    );
    return data;
  },

  async updateLabel(
    organizationId: string,
    labelId: string,
    payload: UpdateLabelPayload,
  ): Promise<Label> {
    const { data } = await api.patch(
      `${getBaseUrl(organizationId)}/${labelId}`,
      payload,
    );
    return data;
  },

  async deleteLabel(
    organizationId: string,
    labelId: string,
  ): Promise<void> {
    await api.delete(`${getBaseUrl(organizationId)}/${labelId}`);
  },
};