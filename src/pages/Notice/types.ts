export type Notice = {
  n_num: number;
  n_title: string;
  n_content: string;
  n_udate: string;
  n_import: number;
  isNew?: boolean;
};

export type NoticeListResponse = {
  data: Notice[];
  totalPages: number;
  totalItems: number;
};
