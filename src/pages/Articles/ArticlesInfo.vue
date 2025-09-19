<template>
  <div>
    <RejectModal
      v-model="showRejectModal"
      title="Rejection Reason"
      @close="handleModalClose"
      @submit="handleReject"
    >
      <div class="form-group">
        <label>Reason</label>
        <textarea
          v-model="rejectReason"
          class="form-control"
          rows="3"
          placeholder="Enter reason..."
        ></textarea>
      </div>
    </RejectModal>

    <div class="content-wrapper">
      <ContentHeaderPage :title="header.title" :activeTitle="header.activeTitle" />
      <section class="content">
        <div class="container-fluid">
          <div class="row">
            <div class="col-md-12">
              <div class="card">
                <div class="card-body">
                  <div class="tab-content">
                    <div class="tab-pane active" id="settings">
                      <div class="card">
                        <div class="card-body">
                          <div class="row">
                            <div class="col-md-12">
                              <div class="form-group">
                                <label>Status</label>
                                <div>{{ isEdited ? "edited" : data.moderationStatus }}</div>
                              </div>
                            </div>
                            <div class="col-md-12">
                              <div class="form-group">
                                <label>Sub-Admin</label>
                                <div>{{ assignedSubAdmin ? assignedSubAdmin : "Not Assigned" }}</div>
                              </div>
                            </div>
                            <div class="col-md-12">
                              <div class="form-group">
                                <label>Title</label>
                                <div>{{ data.title }}</div>
                              </div>
                            </div>
                            <div v-if="data.cover" class="col-md-12">
                              <div class="form-group">
                                <label>Image</label>
                                <div class="row">
                                  <ImageOrVideoPreview :src="getMediaUrl(data.cover)" />
                                </div>
                              </div>
                            </div>
                            <div v-if="data.content" class="col-md-12">
                              <div class="form-group">
                                <label>Content</label>
                                <div ref="contentRoot">
                                  <HTMLEditor
                                    :html="showHighlightOnly ? highlightedContent : editableContent"
                                    :is-ediatable="(isModeration || isEdited)"
                                    @print="onHtmlEditorChange"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <!-- Deleted Article Actions -->
                        <div class="card-footer" v-if="isDeleted">
                          <div class="row">
                            <button class="btn btn-success mr-2" @click="deleteArticle">Approve</button>
                            <button class="btn btn-danger mr-2" @click="deleteReject">Reject</button>
                          </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="card-footer">
                          <div class="row d-flex">
                            <div
                              class="col-md-12"
                              v-if="!isEdited && (isModeration || role !== 'sub-admin')"
                            >
                              <div class="form-group">
                                <label>Comment</label>
                                <div class="flex gap-4">
                                  <textarea
                                    v-model="comment"
                                    class="form-control flex-1 mr-2"
                                    rows="3"
                                    style="width: 900px"
                                    placeholder="Write your comment..."
                                  ></textarea>
                                  <button class="btn btn-primary" @click="submitComment">Submit</button>
                                </div>
                              </div>
                            </div>

                            <div
                              class="row"
                              v-if="!disableButtons && !isDeleted && (isModeration || isEdited)"
                            >
                              <button
                                v-if="!contentChanged"
                                class="btn btn-danger mr-2"
                                @click="showRejectModal = true"
                              >
                                Reject
                              </button>

                              <button
                                v-if="!contentChanged"
                                class="btn btn-success"
                                :class="{ disabled: false }"
                                @click="approve(true)"
                              >
                                Approve
                              </button>

                              <div
                                v-if="(isModeration || isEdited) && role === 'admin'"
                                class="d-flex"
                              >
                                <button
                                  class="btn btn-success ml-2"
                                  v-if="contentChanged"
                                  @click="suggestChanges"
                                >
                                  Suggest Changes
                                </button>
                                <button
                                  class="btn btn-warning ml-2"
                                  v-if="contentChanged"
                                  @click="cancelChanges"
                                >
                                  Cancel Changes
                                </button>
                              </div>
                            </div>

                            <!-- Subadmin Assignment -->
                            <div v-if="!isDeleted && role !== 'sub-admin'" class="d-flex">
                              <select
                                v-if="!contentChanged"
                                v-model="data.assignToSubadmin"
                                class="btn btn-success ml-3"
                              >
                                <option value=undefined disabled>Select subadmin</option>
                                <template v-if="loading">
                                  <option>Loading...</option>
                                </template>
                                <template v-if="data.subAdmins && data.subAdmins.length > 0">
                                  <option
                                    v-for="item in data.subAdmins"
                                    :key="item.id"
                                    :value="item.id"
                                  >
                                    {{ item.firstName }} {{ item.lastName }}
                                  </option>
                                </template>
                              </select>
                              <button
                                v-if="!contentChanged"
                                class="btn btn-primary ml-2"
                                @click="assignArticleToSubadmin(data.assignToSubadmin)"
                                :disabled="!data.assignToSubadmin"
                              >
                                Assign Subadmin
                              </button>
                            </div>
                          </div>
                        </div>
                        <!-- End Footer -->
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <teleport to="body" v-if="loaders?.global">
        <LoaderFull />
      </teleport>
    </div>
  </div>
</template>

<script>
import { nextTick } from "vue";
import {backendUrl} from '@/globalConfig'
import { bootCharts, destroyCharts } from "../../helper/renderChart.js";
import sweetalert2Mixin from "../../mixins/sweetalert2Mixin";
import provider from "@/provider";
import DatePicker from "../../components/inc/DatePicker.vue";
import ImageInput from "../../components/inc/ImageInput.vue";
import EventParticipants from "@/pages/EventsCalendar/EventParticipants.vue";
import TableComponent from "@/components/TableComponent.vue";
import DateTimePicker from "@/components/inc/DateTimePicker.vue";
import HTMLEditor from "@/components/inc/HTMLEditor.vue";
import ImageOrVideoInput from "@/components/inc/ImageOrVideoInput.vue";
import RejectModal from "@/pages/Articles/RejectModal.vue";
import ImageOrVideoPreview from "@/components/inc/ImageOrVideoPreview.vue";



export default {
  mixins: [sweetalert2Mixin],
  components: {
    ImageOrVideoPreview,
    ImageOrVideoInput,
    HTMLEditor,
    DateTimePicker,
    TableComponent,
    EventParticipants,
    DatePicker,
    ImageInput,
    RejectModal,
  },
  data: () => ({
    header: { activeTitle: "", title: "" },
    data: {
      articleId: null,
      articleUserId: null,
      content: "",
      title: "",
      filterName: null,
      createdAt: null,
      status: null,
      isApproved: true,
      description: null,
      media: null,
      subAdmins: [],
      assignToSubadmin: null,
      articleVersionId: null,
      createdBy: null,
    },
    showRejectModal: false,
    rejectReason: "",
    comment: "",
    loading: false,
    isModeration: false,
    isEdited: false,
    isDeleted: false,
    role: "",
    editableContent: "",
    originalContent: "",
    contentChanged: false,
    disableButtons: false,
    oldContent: "",
    highlightedContent: "",
    showHighlightOnly: false,
    articleDeletion: false,
    assignedSubAdmin: null,
  }),

  async mounted() {
    this.isEdited = this.$route.query.isEdited;
    this.isDeleted = this.$route.query.isDeleted;
    this.role = localStorage.getItem("role");

    this.switchLoader("global", true);
    try {
      await this.loadData();
      await this.getSubadmin();
    } catch (err) {
      this._serverError(err.message).then(() => {
        this.$router.push(this.globalPath(`pages`));
      });
    }
    this.switchLoader("global", false);
    
     this.$nextTick(() => this._bootChartsNow());

  // Optional: observe for late DOM changes inside the iframe body
  this._obs = new MutationObserver(() => this._bootChartsNow());
  const root = this._chartRoot();
  if (root) this._obs.observe(root, { childList: true, subtree: true });
  
  },
  beforeUnmount() {
  const root = this._chartRoot();
  if (root) destroyCharts(root);
  this._obs?.disconnect();
},

  updated() {
    nextTick(() => {
      destroyCharts(this.$refs.contentRoot);
      bootCharts(this.$refs.contentRoot);
    });
  },


  watch: {
    editableContent() {
      nextTick(() => {
        destroyCharts(this.$refs.contentRoot);
        bootCharts(this.$refs.contentRoot);
      });
    },
    highlightedContent() {
      nextTick(() => {
        this._bootChartsNow();

      });
    },
    showHighlightOnly() {
      nextTick(() => {
        this._bootChartsNow();

      });
    },
  },

  computed: {
    nameWithUpper() {
      const currentType = this.$route.params.type;
      return currentType.charAt(0).toUpperCase() + currentType.slice(1);
    },
  },

  methods: {
    _chartRoot() {
    const host = this.$refs.contentRoot;
    if (!host) return null;
    const iframe = host.querySelector('iframe');
    // when the editor uses an iframe, we must boot inside that document
    return iframe?.contentDocument?.body || host;
  },
  _bootChartsNow() {
    const root = this._chartRoot();
    if (!root) return;
    destroyCharts(root);
    bootCharts(root);
  },
    
    normalizeMediaHtml(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html || '', 'text/html');

    // Images: ensure wrapper + class, remove conflicting attrs
    doc.querySelectorAll('img').forEach(img => {
      img.removeAttribute('width');
      img.removeAttribute('height');
      img.style.removeProperty('width');
      img.style.removeProperty('height');
      img.style.removeProperty('aspect-ratio');

      let fig = img.closest('figure.image');
      if (!fig) {
        fig = doc.createElement('figure');
        fig.className = 'image image--responsive';
        img.parentNode.insertBefore(fig, img);
        fig.appendChild(img);
      } else {
        fig.classList.add('image--responsive');
      }
    });

    // Videos: mark and strip conflicting attrs
    doc.querySelectorAll('video').forEach(v => {
      v.classList.add('video--responsive');
      v.removeAttribute('width');
      v.removeAttribute('height');
      v.style.removeProperty('width');
      v.style.removeProperty('height');
    });

    return doc.body.innerHTML;
  },

        getMediaUrl(item) {
            return "https://"+backendUrl + item.replace(/<img/g, '<img class="medium-img"');
        },
        parseDate(date) {
            return moment(date).format('DD.MM.YY');
        },

        async loadData() {
            if (this.loadItemById) {
                if (this.isEdited) {
                    let data23 = await provider.get(`articles/moderation/${this.$route.params.id}?is_admin=true&&isEdited=true`);
                    console.log('data 23-->', data23);
                    data23.data.content=this.addMaxSizeToImages(data23.data.content);
                    if (!data23.success) throw Error(data23.message);
                    this.header = { title: data23.data.title, activeTitle: 'Articles' }
                    this.isModeration = false;
                    this.data = data23.data;
                    this.articleVersionId = data23.data.articleId;
                    this.editableContent = data23.data.content;
                    this.oldContent = data23.data.oldContent;
                    this.originalContent = data23.data.content;
                    this.assignedSubAdmin = data23.data?.assignedUserName;
                    // this.articleDeletion = data23.data.delRequest;
                    this.showHighlightOnly = true;
                    if (this.oldContent) {
                        this.highlightedContent = await this.highlightDiff(this.oldContent, this.originalContent);
                    } else {
                        this.highlightedContent = this.originalContent;
                    }
                } else {
                    const response = await provider.get(`articles/moderation/${this.$route.params.id}?is_admin=true`);
                    console.log('response-->', response);
                    response.data.content=this.addMaxSizeToImages(response.data.content);
                    console.log('response-->', response.data.content);
                    if (!response.success) throw Error(response.message);
                    this.header = { title: response.data.title, activeTitle: 'Articles' }
                    this.isModeration = response.data.moderationStatus === 'pending'
                    this.data = response.data;
                    this.originalContent = response.data.content;
                    this.editableContent = response.data.content;
                    this.articleUserId = response.data.userId;
                    this.articleId = response.data.id;
                    this.createdBy = `${response.data.user?.firstName} ${response.data.user?.lastName}`;
                    this.articleDeletion = response.data.delRequest;
                    this.disableButtons = response.data.status === 'suggestchanges';
                    this.assignedSubAdmin = response.data?.assignedUserName;
                }
            }
        },
        addMaxSizeToImages(html) {
            if (!html) return html;

            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            // Handle images
            const imgs = doc.querySelectorAll('img');
            imgs.forEach(img => {
                img.style.maxWidth = '400px';
                img.style.maxHeight = '250px';
            });

            // Handle videos
            const videos = doc.querySelectorAll('video');
            videos.forEach(video => {
                video.style.width = '55%';
                // Optional: maintain aspect ratio
                video.style.height = 'auto';
            });

            return doc.body.innerHTML;
        },
        async onHtmlEditorChange(newHtml) {
            this.showHighlightOnly = false;
            console.log("html changess", newHtml, "original content", this.originalContent);
            const extractText = html => {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html || '', 'text/html');
                return doc.body.textContent?.replace(/\s+/g, '').trim() || '';
            };
            const originalText = extractText(this.originalContent);
            const currentText = extractText(newHtml);
            console.log("Extracted:", { originalText, currentText });
            if (this.isEdited) {
                const editedContent = extractText(this.highlightedContent);
                this.contentChanged = currentText !== editedContent;
                this.editableContent = newHtml;
            } else {
                this.contentChanged = originalText !== currentText;
                this.editableContent = newHtml;
            }
            this.$nextTick(() => {
    destroyCharts(this.$refs.contentRoot);
    bootCharts(this.$refs.contentRoot);
  });
            console.log('content changessss', this.contentChanged);

        },

        async suggestChanges() {
            console.log('code passes here');

            if (!this.contentChanged) {
                return this._serverError("No changes detected in content.");
            }

            this.switchLoader('global', true);
            try {
                const response = await this.suggestChangesByAdmin(this.editableContent);
                this._successMessage("Changes Suggested", "The changes have been successfully suggested.");
                this.contentChanged = false;
                this.disableButtons = true;
                await this.loadData(); // reload the article data
            } catch (err) {
                this._serverError("Already changes suggested");
                console.error(err);
            }
            this.switchLoader('global', false);
        },

        async cancelChanges() {
            this.switchLoader('global', true);
            try {
                await this.loadData();
                await this.getSubadmin();
                this.contentChanged = false;
            } catch (error) {
                
            }
            this.switchLoader('global', false);

        },

        async handleReject() {
            if (!this.rejectReason || this.rejectReason.trim() === '') {
                this.showRejectModal = false;
                return this._serverError('Please provide a reason for rejection.');
            }
            console.log('thissss', this.rejectReason);


            this.showRejectModal = false;
            this.switchLoader('global', true);

            try {
                const response = await this.approveArticle(false, this.rejectReason); // Pass rejectReason here
                if (response.success) {
                    this._successMessage('Rejected!', 'The article has been rejected.');
                    this.rejectReason = '';
                    // await this.loadData();
                    if (this.isEdited) {
                        this.$router.push(this.globalPath('articles/edited'));
                    } else {
                        this.$router.push(this.globalPath('articles/moderate'));
                    }
                } else {
                    this._serverError(response.message);
                }
            } catch (err) {
                this._serverError('Something went wrong while rejecting the article.');
            }

            this.switchLoader('global', false);
        },


        async getSubadmin() {
            this.loading = true;
            try {
                const subadmins = await this.getSubAdmins();
                this.data.subAdmins = subadmins;
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },

        async deleteReject() {
            this.switchLoader('global', true);
            try {
                const deleteReject = await this.undoDelete();
                if (deleteReject.success) {
                    this._successMessage('Success', 'Article delete Request Rejected');
                    this.$router.push(this.globalPath('articles/deleted'));
                }
                else {
                    
                    this._errorMessage('Error',deleteReject.message)
                }
            } catch (error) {
                this._serverError('Something went wrong');                
            }
            this.switchLoader('global', false);

        },

        async undoDelete() {
            return provider.put(`articles/rejectDeleteArticleRequest/${this.$route.params.id}`, JSON.stringify({}))
        },

        async deleteArticle() {
            this.switchLoader('global', true);
            try {
                const deleted = await this.destroyArticle();
                if (deleted.success) {
                    this._successMessage('Success', 'Article Deleted Successfully');
                    this.$router.push(this.globalPath('articles/deleted'));
                } else {
                    this._errorMessage('Failed', deleted.message);
                }
            } catch (error) {
                this._serverError('Something went wrong');
            }
            this.switchLoader('global', true);

        },

        async destroyArticle() {
            return provider.delete(`articles/${this.$route.params.id}`);
        },

        async submitComment() {

            this.switchLoader('global', true);
            try {
                const sendMail = await this.commentSend();
                if (sendMail.success === true) {
                    this._successMessage('Success', 'Mail has been sent');
                    this.$router.push(this.globalPath('articles/moderate'));
                } else {
                    this._errorMessage('Failed', sendMail.message);
                }
            } catch (error) {
                this._errorMessage('Error', 'Something went wrong');
            }
            this.switchLoader('global', false);
            
        },

        async commentSend() {
            return provider.post(`articles/SendCommentEmail`,
                JSON.stringify({
                    comment: this.comment,
                    id: this.articleUserId,
                    articleId: this.articleId,
                    role: this.role
                })
            );
        },
        
        async approve(status) {
            this.switchLoader('global', true);
            try {
                const approveRes = await this.approveArticle(status);
                if (approveRes.success) {
                    status
                        ? this._successMessage('Approved!', 'Has been approved.')
                        : this._successMessage('Rejected!', 'Has been rejected.');
                }
                
                if (approveRes && !approveRes.success) return this._serverError(approveRes.message);

                if (this.isEdited) {
                    this.$router.push(this.globalPath('articles/edited'));
                } else {
                    this.$router.push(this.globalPath('articles/moderate'));
                }
            } catch (err) {
                console.error(err);
                this._serverError('Something went wrong');
            }
            await this.loadData();
            this.switchLoader('global', false);
        },

        async approveArticle(status, reason = null) {
            console.log('ressonnn', reason, 'rejectreason', this.rejectReason);
            if (this.isEdited) {
                return provider.patch(`articles/update/${this.$route.params.id}`,
                    JSON.stringify({
                        status: status ? "approved" : "rejected",
                        reason: reason || ''
                    })
                )
            } else {
                return provider.patch(`articles/moderate/${this.$route.params.id}`,
                    JSON.stringify({
                        status: status ? "approved" : "rejected",
                        comment: this.comment,
                        reason: reason || ''
                    })
                );
            }

        },

        async assignArticleToSubadmin(id) {
            try {
                const url = this.isEdited
                    ? backendUrl+':4044/admin/assign-subAdmin?isEdited=true'
                    : backendUrl+ ':4044/admin/assign-subAdmin';

                const payload = JSON.stringify({
                    subAdminId: id,
                    articleId: this.$route.params.id,
                });

                const response = await provider.post(url, payload, undefined, { prefix: '' }, true);

                if (response.success) {
                    this._successMessage("Success", "Sub-admin assigned successfully");
                    await this.loadData();
                    await this.getSubadmin();
                }
            } catch (err) {
                this._serverError("Something went wrong while assigning the subadmin.");
            }
        },


        async getSubAdmins() {
            const response = await provider.post(backendUrl+':4044/admin/sub-admin', undefined, { prefix: '' }, true);
            if (!response.success) {
                throw new Error(response.message);
            }
            return response.data;
        },

        async suggestChangesByAdmin(content) {

            if (this.isEdited) {
                const response = await provider.post(backendUrl+ ':4044/admin/adminSuggestedchanges', JSON.stringify({ suggestChangesText: content, tag: 'admin', status: 'suggestchanges', articleId: Number(this.articleVersionId), versionId: Number(this.$route.params.id) }), undefined, { prefix: '' }, true);
                if (!response.success) {
                    throw new Error(response.message);
                }
                this.$router.push(this.globalPath('articles/edited'));
                return response.data;
            } else {
                const response = await provider.post(backendUrl+':4044/admin/adminSuggestedchanges', JSON.stringify({ suggestChangesText: content, tag: 'admin', status: 'suggestchanges', articleId: Number(this.$route.params.id), versionId: 0 }), undefined, { prefix: '' }, true);
                if (!response.success) {
                    throw new Error(response.message);
                }
                this.$router.push(this.globalPath('articles/moderate'));

                return response.data;
            }

        },

        async handleModalClose() {
            this.rejectReason = '';
            this.showRejectModal = false;
        },

        async highlightDiff(oldHtml, newHtml) {

            const parser = new DOMParser();
            const oldDoc = parser.parseFromString(oldHtml, 'text/html');
            const newDoc = parser.parseFromString(newHtml, 'text/html');

            const oldVideoSrcs = Array.from(oldDoc.querySelectorAll('video')).map(v => v.src.trim());
            const newVideoSrcs = Array.from(newDoc.querySelectorAll('video')).map(v => v.src.trim());

            const oldImageSrcs = Array.from(oldDoc.querySelectorAll('img')).map(img => img.src.trim());
            const newImageSrcs = Array.from(newDoc.querySelectorAll('img')).map(img => img.src.trim());

            const oldText = oldDoc.body.innerText?.trim();
            const newChildren = Array.from(newDoc.body.children);

            const oldTables = Array.from(oldDoc.querySelectorAll('table'));
            const newTables = Array.from(newDoc.querySelectorAll('table'));

            const newContentHtml = newChildren.map(el => {
                const isVideo = el.querySelector('video');
                const isImage = el.querySelector('img');
                const tag = el.tagName.toLowerCase();

            // Table cell highlighting
            if (tag === 'figure' && el.querySelector('table')) {
                const newTable = el.querySelector('table');
                const tableIndex = newTables.indexOf(newTable);
                const oldTable = oldTables[tableIndex];

            const clonedTable = newTable.cloneNode(true);

            if (oldTable && newTable) {
                const oldRows = Array.from(oldTable.rows);
                const newRows = Array.from(newTable.rows);

                for (let r = 0; r < newRows.length; r++) {
                    const newCells = clonedTable.rows[r]?.cells || [];
                    const oldCells = oldRows[r]?.cells || [];

                    for (let c = 0; c < newCells.length; c++) {
                        const newText = newCells[c]?.textContent?.trim();
                        const oldText = oldCells[c]?.textContent?.trim();

                        if (newText !== oldText) {
                            newCells[c].style.backgroundColor = '#fffb91'; // light yellow
                            newCells[c].style.border = '1px solid #ccc';
                        }
                    }
                }

                return `
                    <div style="margin-bottom: 16px;">
                        ${el.outerHTML.replace(el.querySelector('table').outerHTML, clonedTable.outerHTML)}
                    </div>
                    `;
            }
        }

            // New Video Highlight
            if (isVideo) {
                const video = el.querySelector('video');
                const src = video?.src?.trim();
                if (!oldVideoSrcs.includes(src)) {
                    return `
                       <div style="background-color: #e3ffe3; padding: 8px 12px; border-left: 5px solid #28a745; margin-bottom: 12px;">
                       <strong>🆕 New Video</strong>
                        ${el.outerHTML}
                       </div>`;
                }
            }

            // New Image Highlight
            if (isImage) {
                const img = el.querySelector('img');
                const src = img?.src?.trim();
                if (!oldImageSrcs.includes(src)) {
                    return `
                        <div style="background-color: #d1ecf1; padding: 8px 12px; border-left: 5px solid #17a2b8; margin-bottom: 12px;">
                        <strong>🆕 New Image</strong>
                            ${el.outerHTML}
                        </div>`;
                    }
            }

            // New Paragraph Highlight
            const elText = el.textContent?.trim();
            if (!oldText?.includes(elText) && tag === 'p' && !isVideo && !isImage) {
                return `
                   <p style="background-color: #fffb91; padding: 2px 4px; border-radius: 4px;">
                   ${el.innerHTML}
                   </p>`;
                }

                return el.outerHTML;
            }).join('');

            // Removed Videos
            const removedVideoHtml = oldVideoSrcs
            .filter(src => !newVideoSrcs.includes(src))
            .map(src => `
                <div style="background-color: #fff3cd; padding: 8px 12px; border-left: 5px solid #ffc107; margin-bottom: 12px;">
                <strong>❌ Removed Video</strong><br />
                <video class="editor-video" controls src="${src}" style="width: 100%; max-width: 500px;"></video>
                </div>
            `).join('');

            // Removed Images
            const removedImageHtml = oldImageSrcs
                .filter(src => !newImageSrcs.includes(src))
                .map(src => `
                <div style="background-color: #f8d7da; padding: 8px 12px; border-left: 5px solid #dc3545; margin-bottom: 12px;">
                <strong>❌ Removed Image</strong><br />
                <img src="${src}" style="width: 100%; max-width: 500px;" />
                </div>
                `).join('');

    return removedVideoHtml + removedImageHtml + newContentHtml;
}



    }
};
</script>

<style scoped>
.medium-img {
  max-width: 50%;
  height: auto;
}
</style>
